import re
import shutil
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field
from app.config import settings
from app.database import db
from app.services.ai_service import explain_code_file, generate_repo_summary_and_docs
from app.services.auth_service import get_current_user, get_optional_user
from app.services.doc_generator import build_analysis_docx, build_analysis_pdf
from app.services.github_service import fetch_github_repository
from app.services.rag_service import build_faiss_index
from app.services.static_analyzer import analyze_repository_static
from app.services.zip_security import extract_zip_safely

router = APIRouter(prefix="/api/analyzer", tags=["AI Codebase Analyzer"])


class GitHubImportRequest(BaseModel):
    repoUrl: str = Field(..., min_length=3, max_length=250)
    branch: Optional[str] = None
    githubToken: Optional[str] = None


class ExplainFileRequest(BaseModel):
    filePath: str = Field(..., min_length=1)


async def _run_full_analysis_pipeline(
    user_id: str,
    name: str,
    source_type: str,
    files: list,
    repo_url: Optional[str] = None,
    github_meta: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    analysis_id = str(uuid.uuid4())
    static_report = analyze_repository_static(files)
    rag_stats = await build_faiss_index(user_id, analysis_id, files, static_report["fileSymbols"])

    draft_summary = {
        "name": name,
        "metrics": static_report["metrics"],
        "qualityScore": static_report["qualityScore"],
        "bugs": static_report["bugs"],
        "duplicates": static_report["duplicates"],
        "dependencies": static_report["dependencies"],
    }
    docs = await generate_repo_summary_and_docs(draft_summary, files)

    record = {
        "analysisId": analysis_id,
        "userId": user_id,
        "name": name,
        "sourceType": source_type,
        "repoUrl": repo_url,
        "githubMeta": github_meta,
        "overview": docs.get("overview", ""),
        "readmeMarkdown": docs.get("readmeMarkdown", ""),
        "apiDocsMarkdown": docs.get("apiDocsMarkdown", ""),
        "architectureNotes": docs.get("architectureNotes", ""),
        "docProvider": docs.get("provider", "Static Engine"),
        "metrics": static_report["metrics"],
        "qualityScore": static_report["qualityScore"],
        "severityCounts": static_report["severityCounts"],
        "bugs": static_report["bugs"],
        "duplicates": static_report["duplicates"],
        "dependencies": static_report["dependencies"],
        "architectureGraph": static_report["architectureGraph"],
        "structureTree": static_report["structureTree"],
        "ragIndex": rag_stats,
        "files": [
            {
                "path": f["path"],
                "name": f["name"],
                "language": f["language"],
                "lines": f["lines"],
                "size": f["size"],
                "content": f["content"],
            }
            for f in files
        ],
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
    }

    await db.insert_one("analyses", record)
    await db.insert_one("activities", {
        "activityId": str(uuid.uuid4()),
        "userId": user_id,
        "type": "analyzer",
        "title": f"Analyzed {name}",
        "detail": f"{static_report['metrics']['totalFiles']} files • Score {static_report['qualityScore']}/100 • {len(static_report['bugs'])} findings",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    })
    return record


@router.post("/upload-zip")
async def analyze_uploaded_zip(
    file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    filename = file.filename or "repository.zip"
    if not filename.lower().endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only .zip archives are accepted for codebase upload.")

    raw_bytes = await file.read()
    files = extract_zip_safely(raw_bytes, source_label=filename)
    repo_name = re.sub(r"\.zip$", "", filename, flags=re.IGNORECASE)
    record = await _run_full_analysis_pipeline(
        user_id=current_user["userId"],
        name=repo_name,
        source_type="zip",
        files=files,
    )
    return record


@router.post("/github")
async def analyze_github_repo(
    body: GitHubImportRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    repo_data = await fetch_github_repository(body.repoUrl, branch=body.branch, github_token=body.githubToken)
    record = await _run_full_analysis_pipeline(
        user_id=current_user["userId"],
        name=repo_data["fullName"],
        source_type="github",
        files=repo_data["files"],
        repo_url=repo_data["htmlUrl"],
        github_meta={
            "owner": repo_data["owner"],
            "repo": repo_data["repo"],
            "branch": repo_data["defaultBranch"],
            "stars": repo_data["stars"],
            "primaryLanguage": repo_data["primaryLanguage"],
            "description": repo_data["description"],
        },
    )
    return record


@router.get("/list")
async def list_analyses(
    q: Optional[str] = None,
    source: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    items = await db.find_many("analyses", {"userId": current_user["userId"]}, sort_field="createdAt", descending=True, limit=100)
    results = []
    q_low = (q or "").lower().strip()
    for a in items:
        if source and source != "all" and a.get("sourceType") != source:
            continue
        if q_low and q_low not in (a.get("name") or "").lower() and q_low not in (a.get("overview") or "").lower():
            continue
        results.append({
            "analysisId": a["analysisId"],
            "name": a.get("name"),
            "sourceType": a.get("sourceType"),
            "repoUrl": a.get("repoUrl"),
            "overview": a.get("overview"),
            "qualityScore": a.get("qualityScore", 0),
            "metrics": a.get("metrics", {}),
            "severityCounts": a.get("severityCounts", {}),
            "bugsCount": len(a.get("bugs") or []),
            "duplicatesCount": len(a.get("duplicates") or []),
            "ragIndex": a.get("ragIndex", {}),
            "createdAt": a.get("createdAt"),
        })
    return results


@router.get("/{analysis_id}")
async def get_analysis_detail(
    analysis_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    analysis = await db.find_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]})
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found or access denied.")
    return analysis


@router.post("/{analysis_id}/explain-file")
async def explain_repository_file(
    analysis_id: str,
    body: ExplainFileRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    analysis = await db.find_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]})
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found.")

    target = next((f for f in (analysis.get("files") or []) if f["path"] == body.filePath), None)
    if not target:
        raise HTTPException(status_code=404, detail=f"File '{body.filePath}' not found in repository.")

    tree_item = next((s for s in (analysis.get("structureTree") or []) if s["path"] == body.filePath), {})
    res = await explain_code_file(
        file_path=target["path"],
        content=target["content"],
        language=target["language"],
        symbols=tree_item.get("symbols"),
    )
    return {"filePath": target["path"], **res}


@router.post("/{analysis_id}/generate-docs")
async def regenerate_repository_docs(
    analysis_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    analysis = await db.find_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]})
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found.")

    docs = await generate_repo_summary_and_docs(analysis, analysis.get("files") or [])
    await db.update_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]}, docs)
    return docs


@router.get("/{analysis_id}/download-docs/{fmt}")
async def download_analysis_docs(
    analysis_id: str,
    fmt: str,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    query = {"analysisId": analysis_id}
    if user:
        query["userId"] = user["userId"]
    analysis = await db.find_one("analyses", query)
    if not analysis:
        raise HTTPException(status_code=404, detail="Repository analysis not found.")

    slug = re.sub(r"[\s\W-]+", "-", (analysis.get("name") or "codebase").lower()).strip("-") or "codebase"
    fmt_low = fmt.lower()
    if fmt_low == "markdown" or fmt_low == "md":
        md = f"{analysis.get('readmeMarkdown', '')}\n\n---\n\n{analysis.get('apiDocsMarkdown', '')}"
        return Response(
            content=md.encode("utf-8"),
            media_type="text/markdown",
            headers={"Content-Disposition": f'attachment; filename="{slug}-docs.md"'},
        )
    if fmt_low == "pdf":
        pdf_bytes = build_analysis_pdf(analysis)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{slug}-report.pdf"'},
        )
    if fmt_low == "docx":
        docx_bytes = build_analysis_docx(analysis)
        return Response(
            content=docx_bytes,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": f'attachment; filename="{slug}-report.docx"'},
        )
    raise HTTPException(status_code=400, detail="Unsupported format. Use markdown, pdf, or docx.")


@router.delete("/{analysis_id}")
async def delete_analysis(
    analysis_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    deleted = await db.delete_one("analyses", {"analysisId": analysis_id, "userId": current_user["userId"]})
    if not deleted:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    await db.delete_one("rag_chats", {"analysisId": analysis_id, "userId": current_user["userId"]})
    safe_user = re.sub(r"[^A-Za-z0-9_-]", "", current_user["userId"])
    safe_proj = re.sub(r"[^A-Za-z0-9_-]", "", analysis_id)
    shutil.rmtree(settings.VECTOR_STORE_DIR / safe_user / safe_proj, ignore_errors=True)
    return {"message": "Analysis and isolated vector index deleted."}
