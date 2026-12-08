import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from app.database import db
from app.services.auth_service import (
    create_access_token,
    get_current_user,
    hash_password,
    sanitize_user,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=80)
    bio: Optional[str] = Field(None, max_length=300)
    githubUsername: Optional[str] = Field(None, max_length=80)
    preferences: Optional[Dict[str, Any]] = None


async def _log_activity(user_id: str, action_type: str, title: str, detail: str = ""):
    await db.insert_one("activities", {
        "activityId": str(uuid.uuid4()),
        "userId": user_id,
        "type": action_type,
        "title": title,
        "detail": detail,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    })


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest):
    email_norm = body.email.lower().strip()
    existing = await db.find_one("users", {"email": email_norm})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    user_id = str(uuid.uuid4())
    user_doc = {
        "userId": user_id,
        "name": body.name.strip(),
        "email": email_norm,
        "passwordHash": hash_password(body.password),
        "role": "developer",
        "bio": "Full-Stack Developer using CodeMind AI",
        "githubUsername": "",
        "preferences": {"theme": "dark", "aiProvider": "auto"},
    }
    await db.insert_one("users", user_doc)
    await _log_activity(user_id, "auth", "Account Created", f"Registered as {email_norm}")

    token = create_access_token(user_id, email_norm, "developer")
    return {"token": token, "user": sanitize_user(user_doc)}


@router.post("/login")
async def login(body: LoginRequest):
    email_norm = body.email.lower().strip()
    user = await db.find_one("users", {"email": email_norm})
    if not user or not verify_password(body.password, user.get("passwordHash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    await _log_activity(user["userId"], "auth", "Signed In", f"Session started for {email_norm}")
    token = create_access_token(user["userId"], email_norm, user.get("role", "developer"))
    return {"token": token, "user": sanitize_user(user)}


@router.get("/me")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    uid = current_user["userId"]
    analyzed_count = await db.count("analyses", {"userId": uid})
    generated_count = await db.count("projects", {"userId": uid})
    return {
        "user": sanitize_user(current_user),
        "stats": {"analyzedCount": analyzed_count, "generatedCount": generated_count},
    }


@router.put("/profile")
async def update_profile(body: ProfileUpdateRequest, current_user: Dict[str, Any] = Depends(get_current_user)):
    patch: Dict[str, Any] = {}
    if body.name is not None:
        patch["name"] = body.name.strip()
    if body.bio is not None:
        patch["bio"] = body.bio.strip()
    if body.githubUsername is not None:
        patch["githubUsername"] = body.githubUsername.strip()
    if body.preferences is not None:
        merged_prefs = {**(current_user.get("preferences") or {}), **body.preferences}
        patch["preferences"] = merged_prefs

    updated = await db.update_one("users", {"userId": current_user["userId"]}, patch)
    await _log_activity(current_user["userId"], "profile", "Profile Updated", "Updated developer profile or preferences")
    return {"user": sanitize_user(updated or {**current_user, **patch})}


@router.post("/logout")
async def logout(current_user: Dict[str, Any] = Depends(get_current_user)):
    await _log_activity(current_user["userId"], "auth", "Signed Out", "User logged out cleanly")
    return {"message": "Logged out successfully"}
