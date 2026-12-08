from typing import Any, Dict
from fastapi import APIRouter, Depends
from app.database import db
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/overview")
async def get_dashboard_overview(current_user: Dict[str, Any] = Depends(get_current_user)):
    uid = current_user["userId"]
    analyses = await db.find_many("analyses", {"userId": uid}, sort_field="createdAt", descending=True, limit=50)
    projects = await db.find_many("projects", {"userId": uid}, sort_field="createdAt", descending=True, limit=50)
    activities = await db.find_many("activities", {"userId": uid}, sort_field="createdAt", descending=True, limit=15)

    severity_totals = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    total_bugs = 0
    total_duplicates = 0
    score_sum = 0

    for a in analyses:
        sev = a.get("severityCounts") or {}
        for k in severity_totals:
            severity_totals[k] += int(sev.get(k, 0))
        total_bugs += len(a.get("bugs") or [])
        total_duplicates += len(a.get("duplicates") or [])
        score_sum += int(a.get("qualityScore", 0))

    avg_quality = round(score_sum / len(analyses)) if analyses else 100

    recent_analyses = [
        {
            "analysisId": a["analysisId"],
            "name": a.get("name"),
            "sourceType": a.get("sourceType"),
            "repoUrl": a.get("repoUrl"),
            "qualityScore": a.get("qualityScore", 0),
            "metrics": a.get("metrics", {}),
            "severityCounts": a.get("severityCounts", {}),
            "bugsCount": len(a.get("bugs") or []),
            "duplicatesCount": len(a.get("duplicates") or []),
            "createdAt": a.get("createdAt"),
        }
        for a in analyses[:6]
    ]

    recent_projects = [
        {
            "projectId": p["projectId"],
            "title": p.get("title"),
            "prompt": p.get("prompt"),
            "techStack": p.get("techStack", {}),
            "status": p.get("status", "completed"),
            "filesCount": len(p.get("files") or []),
            "createdAt": p.get("createdAt"),
        }
        for p in projects[:6]
    ]

    return {
        "totals": {
            "analyzedCount": len(analyses),
            "generatedCount": len(projects),
            "bugsDetected": total_bugs,
            "duplicatesDetected": total_duplicates,
            "avgQualityScore": avg_quality,
        },
        "severityTotals": severity_totals,
        "recentAnalyses": recent_analyses,
        "recentProjects": recent_projects,
        "recentActivities": activities,
    }
