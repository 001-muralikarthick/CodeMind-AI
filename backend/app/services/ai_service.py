


import json
import logging
from typing import Any, Dict, List, Optional
import httpx
from openai import AsyncOpenAI
from app.config import settings

logger = logging.getLogger("codemind.ai")


def _strip_json_fences(raw: str) -> str:
    text = (raw or "").strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return text


async def call_llm(
    prompt: str,
    system_prompt: str = "You are CodeMind AI, an expert Principal Software Architect and Security Engineer.",
    preferred_provider: str = "auto",
    temperature: float = 0.2,
) -> Dict[str, Any]:
    """
    Calls Google Gemini or OpenAI asynchronously and returns {text, provider}.
    Returns {text: None, provider: 'static-fallback'} if no key works.
    """
    providers = []
    if preferred_provider == "openai":
        providers = ["openai", "gemini"]
    elif preferred_provider == "gemini":
        providers = ["gemini", "openai"]
    else:
        providers = ["gemini", "openai"]

    for provider in providers:
        if provider == "gemini" and settings.GEMINI_API_KEY:
            for model_name in ("gemini-flash-lite-latest", "gemini-flash-latest"):
                try:
                    url = (
                        f"https://generativelanguage.googleapis.com/v1beta/models/"
                        f"{model_name}:generateContent?key={settings.GEMINI_API_KEY}"
                    )
                    body = {
                        "systemInstruction": {"parts": [{"text": system_prompt}]},
                        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                        "generationConfig": {"temperature": temperature, "maxOutputTokens": 4096},
                    }
                    async with httpx.AsyncClient(timeout=15.0) as client:
                        resp = await client.post(url, json=body)
                        if resp.status_code == 200:
                            data = resp.json()
                            parts = (
                                data.get("candidates", [{}])[0]
                                .get("content", {})
                                .get("parts", [])
                            )
                            text = "".join(p.get("text", "") for p in parts).strip()
                            if text:
                                return {"text": text, "provider": f"Google Gemini ({model_name})"}
                        else:
                            logger.warning("Gemini API (%s) %s: %s", model_name, resp.status_code, resp.text[:200])
                except Exception as exc:
      
                    logger.warning("Gemini (%s) call error: %s", model_name, exc)

        if provider == "openai" and settings.OPENAI_API_KEY:
            try:
                client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY, max_retries=0)
                resp = await client.chat.completions.create(
                    model="gpt-4o-mini",
                    temperature=temperature,
                    max_tokens=4096,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt},
                    ],
                )
                text = (resp.choices[0].message.content or "").strip()
                if text:
                    return {"text": text, "provider": "OpenAI GPT-4o"}
            except Exception as exc:
                logger.warning("OpenAI call error: %s", exc)

    return {"text": None, "provider": "static-analyzer"}


async def explain_code_file(file_path: str, content: str, language: str, symbols: Optional[Dict] = None) -> Dict[str, Any]:
    snippet = content[:10000]
    prompt = f"""Analyze and clearly explain the following source file from a software project.

File Path: {file_path}
Language: {language}

```
{snippet}
```

Respond in structured Markdown with sections:
1. **Purpose & Responsibility**
2. **Key Functions / Classes & Logic Flow**
3. **Dependencies & Integrations**
4. **Potential Edge Cases or Improvements**"""

    res = await call_llm(prompt)
    if res["text"]:
        return {"explanation": res["text"], "provider": res["provider"]}

    # Deterministic AST-based fallback explanation if external API keys fail quota
    funcs = (symbols or {}).get("functions", [])
    classes = (symbols or {}).get("classes", [])
    imports = (symbols or {}).get("imports", [])
    lines_count = content.count("\n") + 1
    fallback = (
        f"### File Overview: `{file_path}`\n"
        f"- **Language:** `{language}` ({lines_count} lines)\n"
        f"- **Detected Classes:** {', '.join(f'`{c}`' for c in classes) if classes else 'None'}\n"
        f"- **Detected Functions / Methods:** {', '.join(f'`{fn}`' for fn in funcs[:15]) if funcs else 'Top-level module logic'}\n"
        f"- **Imports / Dependencies:** {', '.join(f'`{imp}`' for imp in imports[:12]) if imports else 'None'}\n\n"
        f"#### Summary\n"
        f"This `{language}` module lives at `{file_path}` and encapsulates "
        f"{len(classes)} class definition(s) and {len(funcs)} function/component definition(s). "
        f"Review the Dependencies and Architecture Diagram tabs to see upstream/downstream callers."
    )
    return {"explanation": fallback, "provider": "AST Static Explainer"}


async def generate_repo_summary_and_docs(analysis: Dict[str, Any], files: List[Dict[str, Any]]) -> Dict[str, Any]:
    file_tree_preview = "\n".join(f"- {f['path']} ({f['language']}, {f['lines']} lines)" for f in files[:60])
    deps = analysis.get("dependencies", {})
    bugs = analysis.get("bugs", [])[:15]

    prompt = f"""You are documenting a codebase named "{analysis.get('name', 'Project')}".
Summary Stats:
- Files: {analysis.get('metrics', {}).get('totalFiles')}
- Total Lines: {analysis.get('metrics', {}).get('totalLines')}
- Languages: {json.dumps(analysis.get('metrics', {}).get('languages', {}))}
- Dependencies: {json.dumps(deps)[:1500]}
- Sample Issues Found: {json.dumps(bugs)[:1200]}

Files:
{file_tree_preview}

Generate JSON ONLY matching:
{{
  "overview": "3-4 sentence architectural summary of how the repository works.",
  "readmeMarkdown": "Complete professional README.md with overview, architecture, tech stack, setup & API highlights.",
  "apiDocsMarkdown": "Markdown documenting inferred endpoints/modules/interfaces based on the files.",
  "architectureNotes": "Short narrative describing frontend/backend/database data flow."
}}"""

    res = await call_llm(prompt, temperature=0.15)
    if res["text"]:
        try:
            parsed = json.loads(_strip_json_fences(res["text"]))
            return {**parsed, "provider": res["provider"]}
        except Exception:
            pass

    langs = ", ".join(analysis.get("metrics", {}).get("languages", {}).keys()) or "Multi-language"
    pkgs = ", ".join((deps.get("python", []) + deps.get("javascript", []))[:15]) or "Standard library"
    readme = (
        f"# {analysis.get('name', 'Codebase')}\n\n"
        f"Generated by **CodeMind AI Codebase Analyzer**.\n\n"
        f"## Overview\n"
        f"This repository contains **{analysis.get('metrics', {}).get('totalFiles', len(files))}** source files across **{langs}** "
        f"totaling **{analysis.get('metrics', {}).get('totalLines', 0)}** lines of code.\n\n"
        f"## Key Dependencies\n`{pkgs}`\n\n"
        f"## Directory Structure\n```\n" + "\n".join(f['path'] for f in files[:40]) + "\n```\n\n"
        f"## Code Quality Score\n**{analysis.get('qualityScore', 0)} / 100** "
        f"({len(analysis.get('bugs', []))} issues flagged, {len(analysis.get('duplicates', []))} duplicate blocks detected).\n"
    )
    api_docs = (
        f"# Module & API Reference — {analysis.get('name', 'Codebase')}\n\n"
        + "\n".join(
            f"### `{f['path']}`\n- Language: `{f['language']}` | Lines: `{f['lines']}`"
            for f in files[:25]
        )
    )
    return {
        "overview": f"Analyzed {len(files)} files across {langs}. Static AST, linter, dependency graph, and FAISS vector embeddings are active.",
        "readmeMarkdown": readme,
        "apiDocsMarkdown": api_docs,
        "architectureNotes": "Modules are organized by directory layer and connected via static import analysis.",
        "provider": "Static Documentation Engine",
    }


async def generate_rag_answer(
    question: str,
    repo_name: str,
    retrieved_chunks: List[Dict[str, Any]],
    analysis_summary: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    context_blocks = []
    for idx, ch in enumerate(retrieved_chunks, 1):
        context_blocks.append(
            f"[Chunk {idx}] File: {ch['filePath']} (Lines {ch['startLine']}-{ch['endLine']}, Symbol: {ch.get('symbol', 'module')})\n"
            f"```\n{ch['content'][:2200]}\n```"
        )
    context_text = "\n\n".join(context_blocks) or "No matching chunks indexed."

    prompt = f"""Answer the developer's question about the repository "{repo_name}" strictly based on the retrieved source code below.
Always cite exact file paths and line numbers when referencing implementation details. If something is not present in the retrieved code, state clearly what was found instead.

Repository Summary:
{json.dumps(analysis_summary or {}, default=str)[:800]}

Retrieved Code Context:
{context_text}

Developer Question:
{question}"""

    res = await call_llm(prompt, temperature=0.15)
    if res["text"]:
        return {"answer": res["text"], "provider": res["provider"]}

    # Grounded deterministic answer using actual retrieved chunks when external LLM quota/network is unavailable
    lines = [
        f"Based on the vector search across **{repo_name}**, here are the most relevant sections for *\"{question}\"*: \n"
    ]
    for ch in retrieved_chunks[:4]:
        preview = "\n".join(ch["content"].splitlines()[:12])
        lines.append(
            f"- **`{ch['filePath']}`** (Lines `{ch['startLine']}–{ch['endLine']}`, Symbol: `{ch.get('symbol', 'module')}`, Score: `{ch.get('score', 0):.2f}`):\n"
            f"```\n{preview}\n```"
        )
    return {"answer": "\n".join(lines), "provider": "FAISS Grounded Retriever"}


async def analyze_project_prompt_with_ai(prompt: str) -> Optional[Dict[str, Any]]:
    """
    Uses Gemini / OpenAI LLM to genuinely understand the user's natural-language
    software requirements, classify the true domain, and extract requested features.
    """
    snippet = (prompt or "").strip()[:5000]
    if not snippet:
        return None

    ai_prompt = f"""Analyze this software project specification written by a user and extract its TRUE domain and requirements.
Be careful NOT to misclassify a food ordering/restaurant delivery app that mentions "shopping cart" or "products" as a retail e-commerce store.

Allowed "domainKey" values (choose the single best fit):
- "food" (Food Ordering, Restaurant Menus, Delivery, Dining)
- "ecommerce" (General Retail E-Commerce Store, Electronics/Fashion Store, Marketplace)
- "cricket" (Cricket League, Matches, Players, Scoreboard)
- "gym" (Gym Membership, Fitness Tracker, Workouts, Trainers)
- "hospital" (Hospital, Clinic, Doctors, Patients, Appointments)
- "school" (School, College, Students, Courses, Grades)
- "library" (Library, Books, Borrowing, ISBN)
- "hotel" (Hotel, Resort, Room Booking)
- "realEstate" (Real Estate, Property Listings)
- "carRental" (Car Rental, Fleet Booking)
- "custom" (Any other software domain)

User Requirements:
\"\"\"{snippet}\"\"\"

Respond with JSON ONLY:
{{
  "domainKey": "food",
  "detectedDomain": "Human readable domain name e.g. Online Food Ordering & Delivery",
  "suggestedTitle": "Clean App Title - Subtitle tailored to user prompt",
  "overview": "2-3 sentence summary accurately describing what the user wants to build",
  "detectedFeatures": [
    {{ "name": "Short Feature Name", "description": "Specific capability from the prompt" }}
  ]
}}"""

    res = await call_llm(
        ai_prompt,
        system_prompt="You are a Principal Software Architect classifying software specifications accurately. Return valid JSON only.",
        temperature=0.1,
    )
    if not res.get("text"):
        return None
    try:
        parsed = json.loads(_strip_json_fences(res["text"]))
        if parsed.get("domainKey"):
            parsed["aiProvider"] = res.get("provider", "AI")
            return parsed
    except Exception as exc:
        logger.warning("Failed parsing AI prompt classification JSON: %s", exc)
    return None

