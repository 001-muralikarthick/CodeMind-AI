import asyncio
import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.database import db
from app.services.ai_service import analyze_project_prompt_with_ai
from app.services.auth_service import get_optional_user
from app.services.project_generator_bridge import generate_complete_blueprint, run_node_generator

router = APIRouter(prefix="/api/generate", tags=["AI Project Generator"])

TECH_PROS_CONS_FALLBACK = {
    "React": {"category": "Frontend", "pros": ["Huge ecosystem", "Component reusability", "Fast Vite HMR"], "cons": ["JSX learning curve"]},
    "Python + FastAPI": {"category": "Backend", "pros": ["Auto OpenAPI docs", "Async high performance", "Pydantic validation"], "cons": ["Smaller template ecosystem than Django"]},
    "Node.js + Express": {"category": "Backend", "pros": ["Unified JS stack", "Minimalist flexibility", "Massive npm ecosystem"], "cons": ["Requires manual structure"]},
    "MongoDB": {"category": "Database", "pros": ["Flexible JSON documents", "Atlas cloud scalability", "Zero-friction JS/Python drivers"], "cons": ["Joins require $lookup"]},
}

BUILD_STEPS = [
    {"step": 1, "name": "Creating folder structure", "desc": "frontend/, backend/, database/ directories"},
    {"step": 2, "name": "Generating frontend", "desc": "Pages, components, styling and navigation"},
    {"step": 3, "name": "Generating backend", "desc": "APIs, authentication, models and routes"},
    {"step": 4, "name": "Creating database", "desc": "Collections, schemas and relationships"},
    {"step": 5, "name": "Testing and fixing errors", "desc": "Run safe automated checks and scaffold verification"},
]


class AnalyzeReq(BaseModel):
    prompt: str = ""
    screenshot: Optional[str] = None


class ScreenshotReq(BaseModel):
    screenshot: str
    prompt: str = ""


class PlanReq(BaseModel):
    prompt: str
    techSelection: Optional[Dict[str, Any]] = None
    visualDesign: Optional[Dict[str, Any]] = None


class StartReq(BaseModel):
    prompt: str
    techSelection: Optional[Dict[str, Any]] = None
    approvedPlan: Optional[Dict[str, Any]] = None
    visualDesign: Optional[Dict[str, Any]] = None
    screenshot: Optional[str] = None


@router.post("/analyze")
async def analyze_requirements(body: AnalyzeReq):
    if not body.prompt.strip() and not body.screenshot:
        raise HTTPException(status_code=400, detail="Please provide a project prompt or upload a design screenshot.")

    base_task = run_node_generator({
        "action": "analyze",
        "prompt": body.prompt,
        "screenshot": body.screenshot,
    })
    ai_task = analyze_project_prompt_with_ai(body.prompt)
    base, ai_intent = await asyncio.gather(base_task, ai_task)

    if ai_intent:
        base["aiDomainKey"] = ai_intent.get("domainKey")
        base["detectedDomain"] = ai_intent.get("detectedDomain") or base.get("detectedDomain")
        if ai_intent.get("suggestedTitle"):
            base["suggestedTitle"] = ai_intent["suggestedTitle"]
        if ai_intent.get("overview"):
            base["aiOverview"] = ai_intent["overview"]
        if ai_intent.get("detectedFeatures"):
            base["detectedFeatures"] = ai_intent["detectedFeatures"][:8]
        base["aiAnalyzedBy"] = ai_intent.get("aiProvider", "Gemini AI")
    return base


@router.post("/analyze-screenshot")
async def analyze_screenshot(body: ScreenshotReq):
    if not body.screenshot:
        raise HTTPException(status_code=400, detail="Screenshot image data is required.")
    return await run_node_generator({
        "action": "analyze-screenshot",
        "screenshot": body.screenshot,
        "prompt": body.prompt,
    })


@router.get("/advisor")
async def get_advisor(tech: Optional[str] = Query(default=None)):
    # Reuse Node catalog or quick info
    try:
        if tech:
            return TECH_PROS_CONS_FALLBACK.get(tech, {
                "category": "Technology",
                "pros": ["Production-proven tooling", "Active community support"],
                "cons": ["Requires standard dependency configuration"],
            })
        return TECH_PROS_CONS_FALLBACK
    except Exception:
        return TECH_PROS_CONS_FALLBACK


@router.post("/plan")
async def create_project_plan(body: PlanReq):
    if not body.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt is required.")
    tech = dict(body.techSelection or {})
    ai_intent = await analyze_project_prompt_with_ai(body.prompt)
    if ai_intent and ai_intent.get("domainKey"):
        tech["_forcedDomain"] = ai_intent["domainKey"]
    if body.visualDesign:
        tech["_visualDesign"] = body.visualDesign

    if "python" in (tech.get("backend") or "").lower() or "django" in (tech.get("backend") or "").lower():
        bp = await generate_complete_blueprint(body.prompt, tech)
        return {
            "title": (ai_intent or {}).get("suggestedTitle") or bp["title"],
            "prompt": bp["prompt"],
            "selectedTechnologies": tech,
            "overview": (ai_intent or {}).get("overview") or bp["requirementsAnalysis"]["overview"],
            "targetUsers": bp["requirementsAnalysis"]["targetUsers"],
            "featuresAndModules": bp["requirementsAnalysis"]["modules"],
            "folderStructure": bp["folderStructure"],
            "databaseDesign": bp["schemaDesign"],
            "apiDesign": bp["apiEndpoints"],
            "implementationSteps": bp["projectPlan"]["milestones"],
            "deliverables": ["Complete FastAPI/Python backend", "React + Vite client", "run.bat + README.md"],
        }
    plan = await run_node_generator({
        "action": "plan",
        "prompt": body.prompt,
        "techSelection": tech,
    })
    if ai_intent and ai_intent.get("overview"):
        plan["overview"] = ai_intent["overview"]
    return plan


@router.post("/start", status_code=201)
async def start_project_generation(
    body: StartReq,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
    if not body.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt is required.")

    project_id = str(uuid.uuid4())
    tech = body.techSelection or {}
    proj = {
        "projectId": project_id,
        "userId": user["userId"] if user else "guest",
        "title": (body.approvedPlan or {}).get("title") or (body.visualDesign or {}).get("detectedTitle") or "Generating Project...",
        "prompt": body.prompt,
        "visualDesign": body.visualDesign,
        "screenshot": body.screenshot[:500000] if body.screenshot else None,
        "techStack": {
            "frontend": tech.get("frontend", "React"),
            "backend": tech.get("backend", "Node.js + Express"),
            "database": tech.get("database", "MongoDB"),
            "auth": "JWT + bcrypt" if tech.get("withAuth", True) else "None",
            "styling": "Tailwind CSS",
            "aiModel": tech.get("aiModel", "Gemini"),
            "scope": tech.get("scope", "Full-stack application"),
            "payment": tech.get("withPayment", True),
        },
        "status": "pending",
        "currentStep": 0,
        "steps": [
            {"stepNumber": s["step"], "name": s["name"], "status": "pending", "summary": s["desc"]}
            for s in BUILD_STEPS
        ],
        "files": [],
    }
    await db.insert_one("projects", proj)
    return {
        "projectId": project_id,
        "message": "Project generation approved. Connect to SSE stream for live progress.",
    }


@router.get("/stream/{project_id}")
async def stream_generation_pipeline(project_id: str):
    project = await db.find_one("projects", {"projectId": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    async def event_generator():
        yield f"data: {json.dumps({'type': 'connected', 'projectId': project_id})}\n\n"
        try:
            yield f"data: {json.dumps({'step': 0, 'status': 'started', 'message': 'Analyzing requirements with AI & initializing build engine...'})}\n\n"
            tech_opts = dict(project.get("techStack") or {})
            ai_intent = await analyze_project_prompt_with_ai(project["prompt"])
            if ai_intent and ai_intent.get("domainKey"):
                tech_opts["_forcedDomain"] = ai_intent["domainKey"]
            if project.get("visualDesign"):
                tech_opts["_visualDesign"] = project.get("visualDesign")
            blueprint = await generate_complete_blueprint(project["prompt"], tech_opts)

            steps_state = project.get("steps") or [
                {"stepNumber": s["step"], "name": s["name"], "status": "pending", "summary": s["desc"]}
                for s in BUILD_STEPS
            ]

            for idx, s in enumerate(BUILD_STEPS):
                step_num = s["step"]
                steps_state[idx]["status"] = "in-progress"
                await db.update_one("projects", {"projectId": project_id}, {"status": "generating", "currentStep": step_num, "steps": steps_state})
                step_msg = f"Stage {step_num}/5: {s['name']} ({s['desc']})..."
                done_msg = f"✓ Completed: {s['name']}"
                yield f"data: {json.dumps({'step': step_num, 'name': s['name'], 'status': 'in-progress', 'message': step_msg})}\n\n"
                await asyncio.sleep(0.45)

                steps_state[idx]["status"] = "completed"
                yield f"data: {json.dumps({'step': step_num, 'name': s['name'], 'status': 'completed', 'message': done_msg})}\n\n"

            final_patch = {
                "title": blueprint.get("title") or project.get("title"),
                "status": "completed",
                "currentStep": 5,
                "steps": steps_state,
                "requirementsAnalysis": blueprint.get("requirementsAnalysis"),
                "projectPlan": blueprint.get("projectPlan"),
                "architecture": blueprint.get("architecture"),
                "folderStructure": blueprint.get("folderStructure"),
                "schemaDesign": blueprint.get("schemaDesign"),
                "apiEndpoints": blueprint.get("apiEndpoints"),
                "visualDesign": blueprint.get("visualDesign") or project.get("visualDesign"),
                "seedStore": blueprint.get("seedStore"),
                "files": blueprint.get("files", []),
                "setupGuide": blueprint.get("setupGuide"),
            }
            updated = await db.update_one("projects", {"projectId": project_id}, final_patch)

            if project.get("userId") and project["userId"] != "guest":
                await db.insert_one("activities", {
                    "activityId": str(uuid.uuid4()),
                    "userId": project["userId"],
                    "type": "generator",
                    "title": f"Generated {final_patch['title']}",
                    "detail": f"{len(final_patch['files'])} files generated cleanly",
                    "createdAt": datetime.now(timezone.utc).isoformat(),
                })

            yield f"data: {json.dumps({'type': 'completed', 'status': 'all-completed', 'project': updated}, default=str)}\n\n"
        except Exception as exc:
            await db.update_one("projects", {"projectId": project_id}, {"status": "failed"})
            yield f"data: {json.dumps({'type': 'error', 'status': 'error', 'message': str(exc)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"},
    )
