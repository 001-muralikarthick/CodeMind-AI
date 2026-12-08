@echo off
title CodeMind AI v2.0 - Codebase Analyzer & Project Generator
echo ============================================================
echo   CodeMind AI v2.0 (FastAPI + FAISS RAG + React Studio)
echo ============================================================
echo.
echo [1/3] Installing Python FastAPI dependencies...
pip install -r backend\requirements.txt
echo [2/3] Installing Node.js & React frontend packages...
call npm install
call npm install --prefix client
call npm install --prefix server
echo.
echo [3/3] Starting FastAPI Backend (Port 8000) & React Client (Port 5173)...
echo - Frontend: http://localhost:5173
echo - API Docs: http://localhost:8000/docs
echo.
call npm run dev
pause
