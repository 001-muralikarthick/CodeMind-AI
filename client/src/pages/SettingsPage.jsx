import React, { useEffect, useState } from 'react';
import { Settings, Sun, Moon, Cpu, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, updateUserState } = useAuth();
  const [aiProvider, setAiProvider] = useState(user?.preferences?.aiProvider || 'auto');
  const [health, setHealth] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiService.getHealth().then(setHealth).catch(() => null);
  }, []);

  const handleSave = async () => {
    const res = await apiService.updateProfile({
      preferences: { theme, aiProvider },
    });
    if (res?.user) updateUserState(res.user);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
          <Settings className="w-6 h-6 text-indigo-500" />
          <span>Platform Settings</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">Configure UI theme, default AI engine preference, and inspect backend diagnostics.</p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-900 dark:text-white">Interface Theme</label>
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <button
              onClick={() => setTheme('dark')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center space-x-2 ${
                theme === 'dark' ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Dark Theme</span>
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center space-x-2 ${
                theme === 'light' ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Light Theme</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-900 dark:text-white">Preferred LLM Provider</label>
          <select
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value)}
            className="w-full max-w-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
          >
            <option value="auto">Auto (Gemini Primary + OpenAI Fallback)</option>
            <option value="gemini">Google Gemini API</option>
            <option value="openai">OpenAI GPT-4o API</option>
          </select>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5"
        >
          {saved && <CheckCircle2 className="w-4 h-4" />}
          <span>{saved ? 'Preferences Saved!' : 'Save Preferences'}</span>
        </button>
      </div>

      {health && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
          <div className="font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-emerald-500" />
            <span>Backend Engine Diagnostics</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-300">
            <div>System: {health.system} ({health.version})</div>
            <div>AI Provider: {health.aiProvider}</div>
            <div>Database Mode: {health.databaseMode}</div>
            <div>RAG Vector Engine: {health.ragEngine}</div>
          </div>
        </div>
      )}
    </div>
  );
}
