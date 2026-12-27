import path from 'path';
import { createRequire } from 'module';

const _require = createRequire(import.meta.url);
let _sucraseTransform = null;
try {
  _sucraseTransform = _require(path.resolve(process.cwd(), 'client/node_modules/sucrase')).transform;
} catch {
  try {
    _sucraseTransform = _require('sucrase').transform;
  } catch {
    _sucraseTransform = null;
  }
}

/**
 * CodeMind AI - Bespoke UI & Chat-Modification Synthesizer (Lovable-style Engine)
 * Uses Google Gemini / OpenAI GPT-4o-mini when active to synthesize domain-custom
 * UI pages and live natural-language modifications tailored to each client prompt & screenshot.
 */

function stripCodeFences(raw = '') {
  let text = String(raw || '').trim();
  if (text.startsWith('```')) {
    const lines = text.split(/\r?\n/);
    if (lines[0].startsWith('```')) lines.shift();
    if (lines.length && lines[lines.length - 1].trim() === '```') lines.pop();
    text = lines.join('\n').trim();
  }
  return text;
}

function extractBalancedJson(raw = '') {
  const cleaned = stripCodeFences(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first !== -1 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('Invalid JSON response from AI synthesizer');
  }
}

let _openAiExhausted = false;

async function callSynthesizerLLM(prompt, systemInstruction, { jsonMode = false, timeoutMs = 35000, models = ['gemini-flash-lite-latest', 'gemini-flash-latest'] } = {}) {
  const geminiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  const openAiKey = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim();

  if (geminiKey) {
    for (const model of models) {
      const maxTries = model === 'gemini-flash-lite-latest' ? 2 : 1;
      for (let t = 0; t < maxTries; t++) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), timeoutMs);
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
          const body = {
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 8192,
              ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
            },
          };
          const res = await fetch(url, {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            const parts = data?.candidates?.[0]?.content?.parts || [];
            const text = parts.map((p) => p.text || '').join('').trim();
            if (text) return { text, provider: `Google Gemini (${model})` };
          } else {
            const errText = await res.text().catch(() => '');
            console.warn(`[AI Synthesizer] Gemini (${model}) HTTP ${res.status}:`, errText.slice(0, 180));
            if (res.status === 503 && t + 1 < maxTries) {
              await new Promise((r) => setTimeout(r, 1200));
              continue;
            }
          }
        } catch (err) {
          console.warn(`[AI Synthesizer] Gemini (${model}) skipped:`, err.message);
        }
        break;
      }
    }
  }

  if (openAiKey && !_openAiExhausted) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.25,
          ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt },
          ],
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const text = (data?.choices?.[0]?.message?.content || '').trim();
        if (text) return { text, provider: 'OpenAI GPT-4o-mini' };
      } else if (res.status === 429 || res.status === 401) {
        _openAiExhausted = true;
      }
    } catch (err) {
      console.warn('[AI Synthesizer] OpenAI skipped:', err.message);
    }
  }

  return null;
}

const ALLOWED_EXTERNAL_IMPORTS = new Set(['react', 'lucide-react']);

function validateReactModule(code = '') {
  if (!code || code.length < 150) return false;
  if (!code.includes('export default')) return false;
  // Reject disallowed external libraries that aren't installed in generated projects
  const importRegex = /import\s+[\s\S]*?from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = importRegex.exec(code)) !== null) {
    const pkg = m[1];
    if (!pkg.startsWith('.') && !ALLOWED_EXTERNAL_IMPORTS.has(pkg)) {
      return false;
    }
  }
  // Verify exact JSX / ES module compilation via Sucrase so zero syntax errors ever ship
  if (_sucraseTransform) {
    try {
      _sucraseTransform(code, { transforms: ['jsx', 'imports'], production: true });
    } catch (err) {
      console.warn('[AI Synthesizer] JSX compile validation failed:', err.message);
      return false;
    }
  }
  return true;
}

/**
 * Phase 1: Synthesize a genuinely bespoke React OverviewPage.jsx tailored to the prompt & visualDesign
 */
export async function synthesizeBespokeReactOverview({ prompt, blueprint, visualDesign }) {
  const overviewIdx = (blueprint.files || []).findIndex((f) => f.path === 'client/src/pages/OverviewPage.jsx');
  if (overviewIdx === -1) return null;

  const apiFile = (blueprint.files || []).find((f) => f.path === 'client/src/services/api.js')?.content || '';
  const entities = (blueprint.schemaDesign?.collections || [])
    .filter((c) => !['user', 'users'].includes(String(c.name || '').toLowerCase()));
  const entityNames = entities.map((e) => e.name);
  const seedCollections = blueprint.seedStore?.collections || {};

  const sysPrompt = `You are a Principal React + Tailwind UI Engineer like Lovable AI.
Your job is to write ONE complete, self-contained, production-grade React component file: client/src/pages/OverviewPage.jsx.

STRICT TECHNICAL RULES (must obey 100%):
1. Return ONLY raw JavaScript/JSX code for OverviewPage.jsx (no markdown fences, no prose).
2. Component signature MUST be:
   export default function OverviewPage({ onNavigateTab, user, onOpenAuth })
   (Notice: App.jsx may pass onNavigateTab, user, onOpenAuth; handle cases where user or onOpenAuth may be undefined).
3. ONLY allowed imports:
   - import React, { useState, useEffect } from 'react';
   - import { ... } from 'lucide-react'; (standard icons like Search, Plus, CheckCircle2, Calendar, Clock, Sparkles, ArrowRight, Activity, Users, Star, Filter, ShieldCheck, TrendingUp, BarChart3, MapPin, Zap)
   - import { api } from '../services/api';
   NEVER import any other package (no recharts, no framer-motion, no axios, no react-router-dom).
4. Use pure Tailwind CSS utility classes + inline SVG/CSS bars for any charts.
5. Make every button/filter/search/action interactive using React state + api calls (with fallback to the embedded initial seed data below so it looks rich even before creating new rows!).
6. Match the user's exact domain requirements and Visual Design specification (light vs dark palette, layout structure, KPIs, and interactive domain workflows like booking/enrolling/filtering/status changes).
7. Keep code concise (around 120–180 lines) and ensure 100% valid JavaScript/JSX syntax (never leave unescaped single quotes inside single-quoted strings).`;

  const userSpec = `Client Prompt:
"""${prompt}"""

App Title: ${blueprint.title}
Domain Entities: ${JSON.stringify(entityNames)}
Visual Design Spec from Uploaded Screenshot (if provided): ${JSON.stringify(visualDesign || null)}
Seeded Initial Data: ${JSON.stringify(seedCollections).slice(0, 3500)}
Available API Methods snippet (from ../services/api.js):
${apiFile.slice(0, 1500)}

Build a bespoke, visually distinctive OverviewPage.jsx tailored specifically for "${blueprint.title}" — NOT a generic CRUD table! Include:
- Tailored hero/header or domain workspace bar matching ${visualDesign?.designSystem?.theme || 'modern SaaS'} theme
- Search input & domain filter pills that actually filter the rendered cards/rows
- 4 realistic KPI metric cards driven by live + seeded counts
- Interactive domain action cards (e.g., Book Slot / Enroll Course / Reserve / Inspect / Quick Create) with toast feedback
- Interactive data/chart visualization using clean Tailwind bars or SVG
- Navigation triggers calling onNavigateTab('${entityNames[0] || 'Overview'}') and Sign In prompt calling onOpenAuth?.() if protected action needs auth.`;

  let validCode = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await callSynthesizerLLM(
      attempt === 0 ? userSpec : `${userSpec}\n\nIMPORTANT: Your previous attempt had a JSX syntax error. Keep it clean, concise (~130 lines), and double-check all quotes, braces, and closing tags.`,
      sysPrompt,
      { jsonMode: false, timeoutMs: 25000, models: ['gemini-flash-lite-latest'] }
    );
    if (!res?.text) break;
    const candidate = stripCodeFences(res.text);
    if (validateReactModule(candidate)) {
      validCode = { code: candidate, provider: res.provider };
      break;
    }
  }
  if (!validCode) {
    console.warn('[AI Synthesizer] Generated OverviewPage.jsx failed validation; retaining base generator.');
    return null;
  }

  blueprint.files[overviewIdx] = {
    ...blueprint.files[overviewIdx],
    content: validCode.code,
  };
  blueprint.synthesizedBy = validCode.provider;
  return blueprint;
}

/**
 * Phase 1B: Synthesize bespoke overview/layout customization for Vanilla HTML+JS projects
 */
export async function synthesizeBespokeHtmlApp({ prompt, blueprint, visualDesign }) {
  const htmlIdx = (blueprint.files || []).findIndex((f) => f.path === 'client/index.html');
  const jsIdx = (blueprint.files || []).findIndex((f) => f.path === 'client/src/app.js');
  if (htmlIdx === -1 || jsIdx === -1) return null;

  const currentHtml = blueprint.files[htmlIdx].content;
  const currentJs = blueprint.files[jsIdx].content;
  const seedCollections = blueprint.seedStore?.collections || {};

  const sysPrompt = `You are a Principal Frontend Architect (Lovable AI style) customizing a Vanilla HTML + Tailwind CDN + ES Module JS app.
Return valid JSON ONLY:
{
  "appJs": "<complete working client/src/app.js ES module>"
}
STRICT RULES:
1. Keep import { api } from './api.js'; at top of app.js.
2. Keep the existing DOM IDs intact so client/index.html works seamlessly: brandBtn, navTabs, authControls, appRoot, recordModal, recordForm, modalTitle, modalFields, closeModalBtn, authModal, authForm, authModalHeading, authTabLogin, authTabRegister, authNameWrap, authNameInput, authEmailInput, authPasswordInput, authSubmitBtn, closeAuthBtn, fillDemoUserBtn, fillDemoAdminBtn, toastBox.
3. Preserve Option 2 Auth: NO forced auto-login on load; show Sign In + Create Account buttons when logged out, open authModal when logged-out user triggers Create/Edit/Delete or primary protected action.
4. Make the Overview tab (#appRoot when activeTab === 'overview') 100% bespoke to the client's prompt & visualDesign (search bar, filter pills, 4 KPI cards, domain-specific interactive cards/chart/booking actions populated from seedRows + live API)!`;

  const userSpec = `Client Prompt: "${prompt}"
Title: ${blueprint.title}
Visual Design Spec: ${JSON.stringify(visualDesign || null)}
Seed Collections: ${JSON.stringify(seedCollections).slice(0, 3000)}
Reference current app.js structure:
${currentJs.slice(0, 4500)}`;

  const res = await callSynthesizerLLM(userSpec, sysPrompt, { jsonMode: true, timeoutMs: 25000, models: ['gemini-flash-lite-latest'] });
  if (!res?.text) return null;

  try {
    const parsed = extractBalancedJson(res.text);
    const nextJs = stripCodeFences(parsed?.appJs || '');
    if (nextJs.length > 500 && nextJs.includes('renderPage') && nextJs.includes('authModal')) {
      blueprint.files[jsIdx] = { ...blueprint.files[jsIdx], content: nextJs };
      blueprint.synthesizedBy = res.provider;
      return blueprint;
    }
  } catch (err) {
    console.warn('[AI Synthesizer] HTML bespoke JSON parse failed:', err.message);
  }
  return null;
}

/**
 * Phase 3: True AI Chat-to-Edit Modification Engine (Lovable Iteration Loop)
 * Supports surgical find/replace patches on large entry files (e.g. TasteDash App.jsx),
 * new standalone page/component generation (addedFiles), and direct small-file rewrites.
 */
function applySurgicalPatch(source = '', find = '', replace = '') {
  if (!find || typeof source !== 'string') return null;
  if (source.includes(find)) {
    return source.replace(find, replace);
  }
  const normSource = source.replace(/\r\n/g, '\n');
  const normFind = find.replace(/\r\n/g, '\n').trim();
  if (normFind && normSource.includes(normFind)) {
    return normSource.replace(normFind, replace.replace(/\r\n/g, '\n'));
  }
  // Line-trimmed whitespace-tolerant match for LLM-indented snippets
  const srcLines = normSource.split('\n');
  const findLines = normFind.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  if (findLines.length > 0) {
    for (let i = 0; i <= srcLines.length - findLines.length; i++) {
      let allMatch = true;
      for (let j = 0; j < findLines.length; j++) {
        if (srcLines[i + j].trim() !== findLines[j]) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        const before = srcLines.slice(0, i);
        const after = srcLines.slice(i + findLines.length);
        return [...before, replace.replace(/\r\n/g, '\n'), ...after].join('\n');
      }
    }
  }
  return null;
}

export async function synthesizeProjectModification({ project, instruction }) {
  const files = Array.isArray(project?.files) ? project.files : [];
  if (!files.length || !instruction) return null;

  const priorityPaths = [
    'client/src/App.jsx',
    'client/src/pages/OverviewPage.jsx',
    'client/src/components/Navbar.jsx',
    'client/index.html',
    'client/src/app.js',
    'client/src/App.vue',
    'client/src/app/app.component.ts',
  ];
  const prioritized = [];
  for (const p of priorityPaths) {
    const found = files.find((f) => f.path === p);
    if (found && prioritized.length < 4) prioritized.push(found);
  }

  const fileListManifest = files.map((f) => `- ${f.path}`).join('\n');
  // Give App.jsx / app.js plenty of context (up to 26000 chars) so full header/routes are visible
  const fileSnapshots = prioritized
    .map((f) => {
      const cap = f.path.endsWith('App.jsx') || f.path.endsWith('app.js') ? 26000 : 5000;
      return `=== FILE: ${f.path} ===\n${(f.content || '').slice(0, cap)}`;
    })
    .join('\n\n');

  const sysPrompt = `You are Lovable AI / Principal Full-Stack Engineer modifying an existing generated codebase based on a user's instruction.
Return VALID JSON ONLY matching:
{
  "summary": "1-2 sentence explanation of exact edits applied",
  "addedFiles": [
    { "path": "client/src/pages/SpecialOffersPage.jsx", "category": "frontend", "language": "javascript", "content": "COMPLETE new file content" }
  ],
  "patches": [
    { "path": "client/src/App.jsx", "find": "EXACT verbatim substring from existing file", "replace": "replacement substring" }
  ],
  "modifiedFiles": []
}

CRITICAL ENGINEERING RULES:
1. PREFER "addedFiles" + "patches" over rewriting huge files in "modifiedFiles"!
   - When adding a new page/feature/section (e.g. Special Offers, Analytics, Settings, Coupons):
     a) Create a rich, interactive new React component in "addedFiles" (e.g. client/src/pages/SpecialOffersPage.jsx, ~100-160 lines, matching the app's exact Tailwind theme and interactive state).
     b) Use "patches" on client/src/App.jsx (or Navbar.jsx) with 2-3 small EXACT "find" snippets to: (i) import the new component, (ii) add the navigation button/tab in header/navbar, and (iii) render the new view when that tab is active!
2. Every "find" string in "patches" MUST match characters VERBATIM from the source file shown below. Keep "find" short and unique (3-8 lines).
3. Use "modifiedFiles" ONLY for small files (<150 lines) when rewriting an entire file is cleaner than patches.
4. Keep all JSX 100% valid (escape apostrophes inside single quotes, close all tags) and ONLY import packages already in the project ('react', 'lucide-react', relative paths).`;

  const userSpec = `Project Title: ${project.title || 'Generated App'}
Tech Stack: ${JSON.stringify(project.techStack || {})}
User Modification Request:
"""${instruction}"""

All Project Files:
${fileListManifest}

Key Source Files:
${fileSnapshots}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const promptWithRetry = attempt === 0
      ? userSpec
      : `${userSpec}\n\nIMPORTANT RETRY NOTE: Previous patch/JSX validation failed. Make sure every "find" string matches VERBATIM from client/src/App.jsx above, and keep all JSX syntax 100% valid.`;

    const res = await callSynthesizerLLM(promptWithRetry, sysPrompt, {
      jsonMode: true,
      timeoutMs: 25000,
      models: ['gemini-flash-lite-latest'],
    });
    if (!res?.text) break;

    try {
      const parsed = extractBalancedJson(res.text);
      const rawMods = Array.isArray(parsed?.modifiedFiles) ? parsed.modifiedFiles : [];
      const rawAdds = Array.isArray(parsed?.addedFiles) ? parsed.addedFiles : [];
      const rawPatches = Array.isArray(parsed?.patches) ? parsed.patches : [];

      if (rawMods.length === 0 && rawAdds.length === 0 && rawPatches.length === 0) {
        console.warn(`[AI Synthesizer] Attempt ${attempt}: LLM returned zero changes`);
        continue;
      }

      const finalModMap = new Map();
      for (const m of rawMods) {
        if (m?.path && m?.content && String(m.content).trim().length >= 20) {
          finalModMap.set(m.path, stripCodeFences(m.content));
        }
      }

      // Apply surgical patches per target file
      let patchFailed = false;
      for (const p of rawPatches) {
        if (!p?.path || !p?.find || p?.replace === undefined) {
          console.warn('[AI Synthesizer] Invalid patch object:', JSON.stringify(p).slice(0, 150));
          patchFailed = true;
          break;
        }
        const currentContent = finalModMap.has(p.path)
          ? finalModMap.get(p.path)
          : (files.find((f) => f.path === p.path)?.content || '');
        const patched = applySurgicalPatch(currentContent, p.find, p.replace);
        if (patched === null) {
          console.warn(`[AI Synthesizer] Surgical patch did not match in ${p.path}. find=${JSON.stringify(p.find).slice(0, 140)}`);
          patchFailed = true;
          break;
        }
        finalModMap.set(p.path, patched);
      }
      if (patchFailed) continue;

      const validAdds = [];
      let jsxInvalid = false;
      for (const a of rawAdds) {
        if (!a?.path || !a?.content || String(a.content).trim().length < 20) {
          console.warn('[AI Synthesizer] Empty addedFile rejected:', a?.path);
          jsxInvalid = true;
          break;
        }
        const cleanAdd = stripCodeFences(a.content);
        if (a.path.endsWith('.jsx') && !validateReactModule(cleanAdd)) {
          console.warn('[AI Synthesizer] addedFile failed React/JSX validation:', a.path);
          jsxInvalid = true;
          break;
        }
        validAdds.push({
          path: a.path,
          name: a.path.split('/').pop(),
          category: a.category || (a.path.startsWith('client/') ? 'frontend' : 'backend'),
          language: a.language || (a.path.endsWith('.css') ? 'css' : a.path.endsWith('.html') ? 'html' : 'javascript'),
          content: cleanAdd,
        });
      }
      if (jsxInvalid) continue;

      const validMods = [];
      for (const [mPath, mContent] of finalModMap.entries()) {
        if (mPath.endsWith('.jsx') && !validateReactModule(mContent)) {
          console.warn('[AI Synthesizer] modifiedFile failed React/JSX validation:', mPath);
          jsxInvalid = true;
          break;
        }
        validMods.push({ path: mPath, content: mContent });
      }
      if (jsxInvalid || (validMods.length === 0 && validAdds.length === 0)) continue;

      return {
        summary: parsed.summary || `Applied AI update: "${instruction}"`,
        provider: res.provider,
        modifiedFiles: validMods,
        addedFiles: validAdds,
      };
    } catch (err) {
      console.warn('[AI Synthesizer] Modification JSON parse failed:', err.message);
    }
  }

  return null;
}
