# CodeMind AI — Intelligent Codebase Analyzer & AI Project Generator

CodeMind AI is a full-stack SaaS developer assistant combining an **AI Codebase Analyzer (AST, Ruff, Tree-sitter, React Flow, FAISS Vector RAG)** and an **AI Project Generator (Multi-stack code generation, Monaco Editor, Live Preview, ZIP + PDF/DOCX export)**.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS (Dark & Light Themes), React Router, Axios, React Flow (`@xyflow/react`), Monaco Editor (`@monaco-editor/react`).
- **Backend:** Python, FastAPI, REST APIs, SSE Streaming, JWT (`PyJWT` + `bcrypt`).
- **Database:** MongoDB (`motor` / MongoDB Atlas or local `127.0.0.1:27017` with local JSON fallback).
- **AI & RAG:** Google Gemini API & OpenAI API, **FAISS** Vector Index (`backend/vector_store/{user_id}/{analysis_id}`), Symbol-aware Code Chunking.
- **Static Analysis:** Python `ast`, `tree-sitter` (Python & JavaScript), `ruff` linter, duplicate block detector, secret scanner, Zip-Slip safe extractor, GitHub REST API.

## Setup & Run Locally
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, or `OPENAI_API_KEY`.
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   npm install
   npm install --prefix client
   npm install --prefix server
   ```
3. Launch both FastAPI (`http://localhost:8000`) and Vite React (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
   Or double-click `run.bat` on Windows.
