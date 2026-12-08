import io
import os
import posixpath
import zipfile
from typing import Any, Dict, List
from fastapi import HTTPException
from app.config import settings

SKIP_DIRS = {
    "node_modules", ".git", "__pycache__", ".venv", "venv", "env",
    "dist", "build", ".next", ".nuxt", "coverage", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", "target", "bin", "obj", ".idea", ".vscode",
}

BINARY_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".svg", ".woff", ".woff2",
    ".ttf", ".eot", ".otf", ".mp3", ".mp4", ".wav", ".avi", ".mov", ".pdf",
    ".zip", ".tar", ".gz", ".7z", ".rar", ".exe", ".dll", ".so", ".dylib",
    ".pyc", ".pyo", ".class", ".jar", ".war", ".lock", ".bin", ".sqlite", ".db",
}

EXT_TO_LANG = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".mjs": "javascript",
    ".cjs": "javascript",
    ".json": "json",
    ".html": "html",
    ".htm": "html",
    ".css": "css",
    ".scss": "scss",
    ".md": "markdown",
    ".yml": "yaml",
    ".yaml": "yaml",
    ".toml": "toml",
    ".sql": "sql",
    ".sh": "bash",
    ".bat": "bat",
    ".java": "java",
    ".go": "go",
    ".rs": "rust",
    ".cpp": "cpp",
    ".c": "c",
    ".rb": "ruby",
    ".php": "php",
    ".env": "dotenv",
    ".txt": "plaintext",
}


def detect_language(filename: str) -> str:
    lower = filename.lower()
    if lower == "dockerfile":
        return "dockerfile"
    if lower.startswith(".env"):
        return "dotenv"
    _, ext = os.path.splitext(lower)
    return EXT_TO_LANG.get(ext, "plaintext")


def _validate_safe_member_path(raw_name: str) -> str:
    """Prevents Zip-Slip path traversal attacks and normalizes relative paths."""
    normalized = raw_name.replace("\\", "/")
    if normalized.startswith("/") or (len(normalized) > 1 and normalized[1] == ":"):
        raise HTTPException(status_code=400, detail=f"Unsafe absolute path in ZIP: {raw_name}")
    parts = [p for p in normalized.split("/") if p not in ("", ".")]
    if any(p == ".." for p in parts):
        raise HTTPException(status_code=400, detail=f"Path traversal detected in ZIP: {raw_name}")
    clean = posixpath.normpath("/".join(parts))
    if clean.startswith("..") or clean == ".":
        return ""
    return clean


def _strip_common_root(paths: List[str]) -> bool:
    """Checks if every file sits inside a single top-level wrapper folder (common in GitHub zipballs)."""
    if not paths:
        return False
    tops = {p.split("/", 1)[0] for p in paths if "/" in p}
    has_root_file = any("/" not in p for p in paths)
    return len(tops) == 1 and not has_root_file


def extract_zip_safely(zip_bytes: bytes, source_label: str = "archive.zip") -> List[Dict[str, Any]]:
    """
    Safely parses an uploaded or GitHub-downloaded ZIP archive in-memory without writing
    executable files or allowing path traversal. Enforces strict zip-bomb size guardrails.
    """
    if not zip_bytes:
        raise HTTPException(status_code=400, detail="Uploaded ZIP archive is empty.")
    if len(zip_bytes) > settings.MAX_ZIP_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"ZIP archive exceeds maximum size limit ({settings.MAX_ZIP_BYTES // (1024 * 1024)} MB).",
        )

    try:
        zf = zipfile.ZipFile(io.BytesIO(zip_bytes))
    except zipfile.BadZipFile:
        raise HTTPException(status_code=400, detail=f"Invalid or corrupted ZIP file: {source_label}")

    raw_entries: List[tuple[zipfile.ZipInfo, str]] = []
    total_uncompressed = 0

    with zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            # Reject symlinks (external_attr unix symlink flag 0120000 << 16)
            is_symlink = ((info.external_attr >> 16) & 0o170000) == 0o120000
            if is_symlink:
                continue

            safe_path = _validate_safe_member_path(info.filename)
            if not safe_path:
                continue

            total_uncompressed += info.file_size
            if total_uncompressed > settings.MAX_UNCOMPRESSED_BYTES:
                raise HTTPException(
                    status_code=413,
                    detail="ZIP archive exceeds uncompressed size limit (zip-bomb protection).",
                )

            raw_entries.append((info, safe_path))

        strip_prefix = _strip_common_root([p for _, p in raw_entries])
        extracted_files: List[Dict[str, Any]] = []

        for info, safe_path in raw_entries:
            rel_path = safe_path.split("/", 1)[1] if strip_prefix and "/" in safe_path else safe_path
            if not rel_path:
                continue

            segments = rel_path.split("/")
            if any(seg in SKIP_DIRS for seg in segments[:-1]):
                continue

            filename = segments[-1]
            _, ext = os.path.splitext(filename.lower())
            if ext in BINARY_EXTENSIONS or filename in {"package-lock.json", "yarn.lock", "pnpm-lock.yaml"}:
                continue

            if info.file_size > settings.MAX_SINGLE_FILE_BYTES:
                continue

            try:
                content_bytes = zf.read(info.filename)
                if b"\x00" in content_bytes[:4096]:
                    continue  # Skip unrecognized binary blob
                content = content_bytes.decode("utf-8", errors="replace")
            except Exception:
                continue

            extracted_files.append({
                "path": rel_path,
                "name": filename,
                "language": detect_language(filename),
                "size": len(content_bytes),
                "lines": content.count("\n") + 1,
                "content": content,
            })

            if len(extracted_files) >= settings.MAX_FILES_COUNT:
                break

    if not extracted_files:
        raise HTTPException(
            status_code=400,
            detail="No readable source code files were found inside the ZIP archive.",
        )

    return extracted_files
