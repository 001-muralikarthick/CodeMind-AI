import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import db
from app.routes import analyzer, auth, dashboard, generate, projects, rag

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(levelname)s: %(message)s")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await db.connect()
    yield
    await db.close()


app = FastAPI(
    title="CodeMind AI — Codebase Analyzer & Project Generator API",
    version=settings.VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    has_gemini = bool(settings.GEMINI_API_KEY)
    has_openai = bool(settings.OPENAI_API_KEY)
    if has_gemini and has_openai:
        ai_provider = "Google Gemini & OpenAI GPT-4o"
    elif has_gemini:
        ai_provider = "Google Gemini AI"
    elif has_openai:
        ai_provider = "OpenAI GPT-4o"
    else:
        ai_provider = "Local Static & AST Engine"

    return {
        "status": "healthy",
        "system": "CodeMind AI FastAPI Engine",
        "version": settings.VERSION,
        "backend": "Python FastAPI",
        "databaseMode": db.mode,
        "databaseConnected": db.connected,
        "aiProvider": ai_provider,
        "geminiActive": has_gemini,
        "openAIActive": has_openai,
        "hasKey": has_gemini or has_openai,
        "ragEngine": "FAISS Vector Index + AST Chunker",
    }


app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(analyzer.router)
app.include_router(rag.router)
app.include_router(generate.router)
app.include_router(projects.router)
