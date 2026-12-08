import re
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from app.database import db
from app.services.auth_service import get_optional_user
from app.services.doc_generator import (
    build_project_docx,
    build_project_markdown,
    build_project_pdf,
)
from app.services.project_generator_bridge import (
    build_bundle_zip_bytes,
    build_project_zip_bytes,
    run_node_generator,
)

router = APIRouter(prefix="/api/projects", tags=["Generated Projects"])


class ModifyReq(BaseModel):
    instruction: str = Field(..., min_length=2)


class SaveFileReq(BaseModel):
    filePath: str = Field(..., min_length=1)
    content: str


def _slugify(title: str) -> str:
    return re.sub(r"[\s\W-]+", "-", (title or "project").lower()).strip("-") or "project"


async def _find_project_for_user(project_id: str, user: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    proj = await db.find_one("projects", {"projectId": project_id})
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found.")
    owner = proj.get("userId", "guest")
    if owner != "guest" and user and owner != user["userId"]:
        raise HTTPException(status_code=403, detail="Access denied to another user's project.")
    return proj


@router.get("/")
async def list_projects(
    q: Optional[str] = None,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    query: Dict[str, Any] = {"userId": user["userId"]} if user else {}
    projects = await db.find_many("projects", query, sort_field="createdAt", descending=True, limit=100)
    q_low = (q or "").lower().strip()
    out = []
    for p in projects:
        if q_low and q_low not in (p.get("title") or "").lower() and q_low not in (p.get("prompt") or "").lower():
            continue
        out.append({
            "projectId": p["projectId"],
            "title": p.get("title"),
            "prompt": p.get("prompt"),
            "techStack": p.get("techStack"),
            "status": p.get("status"),
            "currentStep": p.get("currentStep"),
            "filesCount": len(p.get("files") or []),
            "createdAt": p.get("createdAt"),
            "updatedAt": p.get("updatedAt"),
        })
    return out


@router.get("/{project_id}")
async def get_project(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    return await _find_project_for_user(project_id, user)


@router.put("/{project_id}/file")
async def save_project_file(
    project_id: str,
    body: SaveFileReq,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    proj = await _find_project_for_user(project_id, user)
    files = list(proj.get("files") or [])
    found = False
    for f in files:
        if f.get("path") == body.filePath:
            f["content"] = body.content
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail=f"File '{body.filePath}' not found in project.")
    updated = await db.update_one("projects", {"projectId": project_id}, {"files": files})
    return {"message": f"Saved {body.filePath}", "project": updated}


@router.post("/{project_id}/modify")
async def modify_project(
    project_id: str,
    body: ModifyReq,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    proj = await _find_project_for_user(project_id, user)
    mod_result = await run_node_generator({
        "action": "modify",
        "project": proj,
        "instruction": body.instruction,
    })
    updated_files = (mod_result.get("project") or {}).get("files", proj.get("files", []))
    updated = await db.update_one("projects", {"projectId": project_id}, {"files": updated_files})
    mod_result["project"] = updated
    return mod_result


@router.get("/{project_id}/quality")
async def get_project_quality(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    return await run_node_generator({"action": "quality", "files": proj.get("files", [])})


@router.post("/{project_id}/debugger")
async def run_project_debugger(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    return await run_node_generator({"action": "debugger", "files": proj.get("files", [])})


@router.get("/{project_id}/download/zip")
async def download_project_zip(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    ts = proj.get("techStack") or {}
    be = ts.get("backend", "").lower()
    fe = ts.get("frontend", "").lower()
    if not any(k in be for k in ("python", "django", "java", "spring")) and not any(k in fe for k in ("vue", "angular", "html", "javascript")):
        proj = await run_node_generator({"action": "enrich", "project": proj})
    zip_bytes = build_project_zip_bytes(proj)
    filename = f"{_slugify(proj.get('title'))}.zip"
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{project_id}/download/pdf")
async def download_project_pdf(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    pdf_bytes = build_project_pdf(proj)
    filename = f"{_slugify(proj.get('title'))}-documentation.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{project_id}/download/docx")
async def download_project_docx(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    docx_bytes = build_project_docx(proj)
    filename = f"{_slugify(proj.get('title'))}-documentation.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{project_id}/download/markdown")
async def download_project_markdown(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    md = build_project_markdown(proj)
    filename = f"{_slugify(proj.get('title'))}-documentation.md"
    return Response(
        content=md.encode("utf-8"),
        media_type="text/markdown",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{project_id}/download/bundle")
async def download_project_bundle(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    proj = await _find_project_for_user(project_id, user)
    ts = proj.get("techStack") or {}
    be = ts.get("backend", "").lower()
    fe = ts.get("frontend", "").lower()
    if not any(k in be for k in ("python", "django", "java", "spring")) and not any(k in fe for k in ("vue", "angular", "html", "javascript")):
        proj = await run_node_generator({"action": "enrich", "project": proj})
    pdf_bytes = build_project_pdf(proj)
    docx_bytes = build_project_docx(proj)
    bundle_bytes = build_bundle_zip_bytes(proj, pdf_bytes, docx_bytes)
    filename = f"{_slugify(proj.get('title'))}-complete-bundle.zip"
    return Response(
        content=bundle_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.delete("/{project_id}")
async def delete_project(project_id: str, user: Optional[Dict[str, Any]] = Depends(get_optional_user)):
    await _find_project_for_user(project_id, user)
    await db.delete_one("projects", {"projectId": project_id})
    return {"message": "Project deleted successfully."}
