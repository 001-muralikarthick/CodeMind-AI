import uuid
from datetime import datetime, timezone
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.database import db
from app.services.ai_service import generate_rag_answer
from app.services.auth_service import get_current_user
from app.services.rag_service import build_faiss_index, retrieve_relevant_chunks

router = APIRouter(prefix="/api/rag", tags=["RAG Codebase Chat"])


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)


@router.get("/{analysis_id}/chat")
async def get_chat_history(
    analysis_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    analysis = await db.find_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]})
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found or access denied.")

    thread = await db.find_one("rag_chats", {"analysisId": analysis_id, "userId": current_user["userId"]})
    return {"analysisId": analysis_id, "messages": (thread or {}).get("messages", [])}


@router.post("/{analysis_id}/chat")
async def ask_codebase_question(
    analysis_id: str,
    body: ChatRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    uid = current_user["userId"]
    analysis = await db.find_one("analyses", {"analysisId": analysis_id, "userId": uid})
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found or access denied.")

    chunks = await retrieve_relevant_chunks(uid, analysis_id, body.question, top_k=6)
    if not chunks and analysis.get("files"):
        # Rebuild index lazily if missing on disk
        file_syms = {s["path"]: s.get("symbols", {}) for s in (analysis.get("structureTree") or [])}
        await build_faiss_index(uid, analysis_id, analysis["files"], file_syms)
        chunks = await retrieve_relevant_chunks(uid, analysis_id, body.question, top_k=6)

    ai_reply = await generate_rag_answer(
        question=body.question,
        repo_name=analysis.get("name", "Repository"),
        retrieved_chunks=chunks,
        analysis_summary={
            "overview": analysis.get("overview"),
            "metrics": analysis.get("metrics"),
            "dependencies": analysis.get("dependencies"),
        },
    )

    citations = [
        {
            "filePath": c["filePath"],
            "startLine": c["startLine"],
            "endLine": c["endLine"],
            "symbol": c.get("symbol", ""),
            "score": round(float(c.get("score", 0.0)), 3),
        }
        for c in chunks
    ]

    now = datetime.now(timezone.utc).isoformat()
    user_msg = {"id": str(uuid.uuid4()), "role": "user", "content": body.question, "timestamp": now}
    assistant_msg = {
        "id": str(uuid.uuid4()),
        "role": "assistant",
        "content": ai_reply["answer"],
        "sources": citations,
        "provider": ai_reply["provider"],
        "timestamp": now,
    }

    existing_thread = await db.find_one("rag_chats", {"analysisId": analysis_id, "userId": uid})
    if existing_thread:
        msgs = list(existing_thread.get("messages") or []) + [user_msg, assistant_msg]
        await db.update_one("rag_chats", {"analysisId": analysis_id, "userId": uid}, {"messages": msgs[-60:]})
    else:
        await db.insert_one("rag_chats", {
            "chatId": str(uuid.uuid4()),
            "analysisId": analysis_id,
            "userId": uid,
            "messages": [user_msg, assistant_msg],
        })

    return {
        "answer": ai_reply["answer"],
        "sources": citations,
        "provider": ai_reply["provider"],
        "userMessage": user_msg,
        "assistantMessage": assistant_msg,
    }
