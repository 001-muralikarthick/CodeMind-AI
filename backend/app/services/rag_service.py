import hashlib
import json
import logging
import re
from pathlib import Path
from typing import Any, Dict, List
import faiss
import httpx
import numpy as np
from openai import AsyncOpenAI
from app.config import settings

logger = logging.getLogger("codemind.rag")
EMBED_DIM = 384


def _chunk_source_files(files: List[Dict[str, Any]], file_symbols: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Splits repository source files into line-bounded, symbol-aware chunks for RAG."""
    chunks: List[Dict[str, Any]] = []
    max_lines = 45
    overlap = 8

    for f in files:
        lines = f["content"].splitlines()
        if not lines:
            continue
        syms = file_symbols.get(f["path"], {})
        symbol_hint = ", ".join((syms.get("classes", []) + syms.get("functions", []))[:6]) or f["name"]

        start = 0
        while start < len(lines):
            end = min(len(lines), start + max_lines)
            block = "\n".join(lines[start:end]).strip()
            if block:
                chunks.append({
                    "chunkId": f"{f['path']}:{start + 1}-{end}",
                    "filePath": f["path"],
                    "language": f["language"],
                    "startLine": start + 1,
                    "endLine": end,
                    "symbol": symbol_hint,
                    "content": block,
                })
            if end == len(lines):
                break
            start = max(start + 1, end - overlap)
            if len(chunks) >= 1800:
                return chunks
    return chunks


def _deterministic_local_embedding(text: str, dim: int = EMBED_DIM) -> np.ndarray:
    """
    Creates an L2-normalized dense semantic-token projection vector (384-dim)
    from identifier tokens and character n-grams when external embedding APIs are unavailable.
    """
    vec = np.zeros(dim, dtype=np.float32)
    tokens = re.findall(r"[A-Za-z_][A-Za-z0-9_]{1,}|[0-9]+", text.lower())
    for tok in tokens:
        # CamelCase / snake_case sub-tokens
        parts = re.split(r"[_]|(?<=[a-z])(?=[A-Z])", tok)
        for p in [tok] + parts:
            if len(p) < 2:
                continue
            h = int(hashlib.blake2b(p.encode("utf-8"), digest_size=8).hexdigest(), 16)
            vec[h % dim] += 1.0
            if len(p) >= 4:
                for i in range(len(p) - 2):
                    tri = p[i : i + 3]
                    ht = int(hashlib.blake2b(tri.encode("utf-8"), digest_size=8).hexdigest(), 16)
                    vec[ht % dim] += 0.35

    norm = np.linalg.norm(vec)
    if norm > 0:
        vec /= norm
    return vec


async def _embed_texts(texts: List[str]) -> tuple[np.ndarray, str]:
    """
    Generates normalized embeddings using Gemini or OpenAI when available,
    falling back seamlessly to dense token-projection vectors so FAISS always indexes cleanly.
    """
    if not texts:
        return np.zeros((0, EMBED_DIM), dtype=np.float32), "empty"

    # Try Gemini Embeddings API in batches
    if settings.GEMINI_API_KEY and len(texts) <= 60:
        for emb_model in ("gemini-embedding-001", "text-embedding-004"):
            try:
                url = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{emb_model}:batchEmbedContents?key={settings.GEMINI_API_KEY}"
                )
                requests_payload = [
                    {
                        "model": f"models/{emb_model}",
                        "content": {"parts": [{"text": t[:3000]}]},
                    }
                    for t in texts
                ]
                async with httpx.AsyncClient(timeout=25.0) as client:
                    resp = await client.post(url, json={"requests": requests_payload})
                    if resp.status_code == 200:
                        embs = [e["values"] for e in resp.json().get("embeddings", [])]
                        if len(embs) == len(texts):
                            arr = np.array(embs, dtype=np.float32)
                            faiss.normalize_L2(arr)
                            return arr, f"Google Gemini Embeddings ({emb_model})"
            except Exception as exc:
                logger.debug("Gemini embedding (%s) fallback: %s", emb_model, exc)

    # Try OpenAI Embeddings API
    if settings.OPENAI_API_KEY and len(texts) <= 100:
        try:
            client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY, max_retries=0)
            resp = await client.embeddings.create(
                model="text-embedding-3-small",
                input=[t[:3000] for t in texts],
            )
            arr = np.array([d.embedding for d in resp.data], dtype=np.float32)
            faiss.normalize_L2(arr)
            return arr, "OpenAI Embeddings (text-embedding-3-small)"
        except Exception as exc:
            logger.debug("OpenAI embedding fallback: %s", exc)

    arr = np.vstack([_deterministic_local_embedding(t) for t in texts]).astype(np.float32)
    return arr, "Local Code Token Vectorizer (384-d FAISS)"


def _store_dir(user_id: str, analysis_id: str) -> Path:
    """Project-level & user-level isolated vector store directory."""
    safe_user = re.sub(r"[^A-Za-z0-9_-]", "", user_id)
    safe_proj = re.sub(r"[^A-Za-z0-9_-]", "", analysis_id)
    path = settings.VECTOR_STORE_DIR / safe_user / safe_proj
    path.mkdir(parents=True, exist_ok=True)
    return path


async def build_faiss_index(
    user_id: str,
    analysis_id: str,
    files: List[Dict[str, Any]],
    file_symbols: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    chunks = _chunk_source_files(files, file_symbols)
    if not chunks:
        return {"chunksCount": 0, "embeddingModel": "none", "dimension": EMBED_DIM}

    texts = [f"File: {c['filePath']}\nSymbols: {c['symbol']}\n{c['content']}" for c in chunks]
    vectors, model_label = await _embed_texts(texts)

    dim = vectors.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(vectors)

    out_dir = _store_dir(user_id, analysis_id)
    faiss.write_index(index, str(out_dir / "index.faiss"))
    meta = {
        "userId": user_id,
        "analysisId": analysis_id,
        "embeddingModel": model_label,
        "dimension": int(dim),
        "chunks": chunks,
    }
    (out_dir / "chunks.json").write_text(json.dumps(meta), encoding="utf-8")

    return {
        "chunksCount": len(chunks),
        "embeddingModel": model_label,
        "dimension": int(dim),
    }


async def retrieve_relevant_chunks(
    user_id: str,
    analysis_id: str,
    query: str,
    top_k: int = 6,
) -> List[Dict[str, Any]]:
    out_dir = _store_dir(user_id, analysis_id)
    index_path = out_dir / "index.faiss"
    chunks_path = out_dir / "chunks.json"

    if not index_path.exists() or not chunks_path.exists():
        return []

    meta = json.loads(chunks_path.read_text(encoding="utf-8"))
    if meta.get("userId") != user_id or meta.get("analysisId") != analysis_id:
        raise PermissionError("Vector context isolation violation blocked.")

    index = faiss.read_index(str(index_path))
    chunks: List[Dict[str, Any]] = meta.get("chunks", [])
    if not chunks:
        return []

    dim = index.d
    q_vecs, q_model = await _embed_texts([query])
    if q_vecs.shape[1] != dim:
        q_vecs = np.vstack([_deterministic_local_embedding(query, dim=dim)]).astype(np.float32)

    k = min(top_k, len(chunks))
    scores, indices = index.search(q_vecs, k)

    results: List[Dict[str, Any]] = []
    for score, idx in zip(scores[0], indices[0]):
        if idx < 0 or idx >= len(chunks):
            continue
        item = dict(chunks[idx])
        item["score"] = float(score)
        results.append(item)
    return results
