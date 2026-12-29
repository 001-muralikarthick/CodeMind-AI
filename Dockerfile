# Single-Container Production Build (Python FastAPI + FAISS + Node.js Generator CLI + React SPA)
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7860

# System deps: Node.js 20 LTS (for server/src/cli/generateCli.mjs) + libgomp1 (for faiss-cpu)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl ca-certificates gnupg libgomp1 \
    && mkdir -p /etc/apt/keyrings \
    && curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg \
    && echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" > /etc/apt/sources.list.d/nodesource.list \
    && apt-get update && apt-get install -y --no-install-recommends nodejs \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Install Python FastAPI + FAISS + AST/Ruff/Tree-sitter dependencies
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# 2. Install Node generator & client build dependencies
COPY package.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/
RUN npm install --prefix server --omit=dev && npm install --prefix client --include=dev

# 3. Copy source and build React production bundle (served by FastAPI)
COPY backend ./backend
COPY server ./server
COPY client ./client

RUN npm run build --prefix client \
    && rm -rf client/node_modules \
    && mkdir -p backend/data backend/vector_store backend/tmp_uploads \
    && chmod -R 777 backend/data backend/vector_store backend/tmp_uploads

ENV NODE_ENV=production

EXPOSE 7860

CMD ["sh", "-c", "python -m uvicorn main:app --app-dir backend --host 0.0.0.0 --port ${PORT:-7860}"]
