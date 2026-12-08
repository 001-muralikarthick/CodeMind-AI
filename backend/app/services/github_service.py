import re
from typing import Any, Dict, Optional, Tuple
import httpx
from fastapi import HTTPException
from app.config import settings
from app.services.zip_security import extract_zip_safely


def parse_github_repo(repo_input: str) -> Tuple[str, str]:
    """Parses owner/repo from a GitHub URL or short 'owner/repo' identifier."""
    cleaned = (repo_input or "").strip().rstrip("/")
    if cleaned.endswith(".git"):
        cleaned = cleaned[:-4]

    match = re.match(r"^(?:https?://github\.com/)?([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)(?:/tree/[^/]+)?$", cleaned)
    if not match:
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub repository format. Use 'https://github.com/owner/repo' or 'owner/repo'.",
        )
    return match.group(1), match.group(2)


async def fetch_github_repository(repo_input: str, branch: Optional[str] = None, github_token: Optional[str] = None) -> Dict[str, Any]:
    owner, repo = parse_github_repo(repo_input)
    token = (github_token or settings.GITHUB_TOKEN or "").strip()

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeMind-AI-Analyzer/2.0",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
        meta_resp = await client.get(f"https://api.github.com/repos/{owner}/{repo}", headers=headers)
        if meta_resp.status_code == 404:
            raise HTTPException(status_code=404, detail=f"GitHub repository '{owner}/{repo}' not found or private.")
        if meta_resp.status_code == 403:
            raise HTTPException(status_code=429, detail="GitHub API rate limit exceeded. Provide a GitHub Token in Settings.")
        if meta_resp.status_code >= 400:
            raise HTTPException(status_code=502, detail=f"GitHub API error ({meta_resp.status_code}).")

        meta = meta_resp.json()
        target_branch = (branch or meta.get("default_branch") or "main").strip()

        zip_url = f"https://api.github.com/repos/{owner}/{repo}/zipball/{target_branch}"
        zip_resp = await client.get(zip_url, headers=headers)
        if zip_resp.status_code >= 400:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to download GitHub archive for branch '{target_branch}' (HTTP {zip_resp.status_code}).",
            )

        files = extract_zip_safely(zip_resp.content, source_label=f"{owner}/{repo}@{target_branch}")

    return {
        "owner": owner,
        "repo": repo,
        "fullName": meta.get("full_name", f"{owner}/{repo}"),
        "description": meta.get("description") or "",
        "defaultBranch": target_branch,
        "stars": meta.get("stargazers_count", 0),
        "primaryLanguage": meta.get("language") or "Unknown",
        "htmlUrl": meta.get("html_url", f"https://github.com/{owner}/{repo}"),
        "files": files,
    }
