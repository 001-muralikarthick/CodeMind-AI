import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy, Save, Loader2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const LANG_MAP = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  json: 'json',
  html: 'html',
  css: 'css',
  markdown: 'markdown',
  yaml: 'yaml',
  sql: 'sql',
  bash: 'shell',
  bat: 'bat',
  dotenv: 'ini',
};

function inferMonacoLanguage(path = '', hint = '') {
  if (LANG_MAP[hint]) return LANG_MAP[hint];
  const p = path.toLowerCase();
  if (p.endsWith('.py')) return 'python';
  if (p.endsWith('.ts') || p.endsWith('.tsx')) return 'typescript';
  if (p.endsWith('.js') || p.endsWith('.jsx') || p.endsWith('.mjs')) return 'javascript';
  if (p.endsWith('.json')) return 'json';
  if (p.endsWith('.html')) return 'html';
  if (p.endsWith('.css')) return 'css';
  if (p.endsWith('.md')) return 'markdown';
  if (p.endsWith('.yml') || p.endsWith('.yaml')) return 'yaml';
  if (p.endsWith('.sql')) return 'sql';
  return 'plaintext';
}

export default function MonacoCodeViewer({
  filePath,
  language,
  code,
  readOnly = true,
  height = '480px',
  onSave,
}) {
  const { theme } = useTheme();
  const [draft, setDraft] = useState(code || '');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraft(code || '');
  }, [filePath, code]);

  const handleCopy = () => {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = async () => {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(filePath, draft);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const dirty = !readOnly && draft !== (code || '');

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2 min-w-0">
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white truncate">{filePath}</span>
          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[10px] font-mono uppercase">
            {inferMonacoLanguage(filePath, language)}
          </span>
          {!readOnly && dirty && (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 text-[10px] font-bold">
              Modified
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {!readOnly && onSave && (
            <button
              onClick={handleSave}
              disabled={!dirty || saving}
              className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold transition"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedToast ? 'Saved!' : 'Save'}</span>
            </button>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <Editor
        height={height}
        language={inferMonacoLanguage(filePath, language)}
        value={draft}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        onChange={(val) => setDraft(val ?? '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'on',
          padding: { top: 12 },
        }}
      />
    </div>
  );
}
