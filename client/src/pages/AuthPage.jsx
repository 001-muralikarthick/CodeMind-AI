import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Cpu,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  FileSearch,
  Wand2,
  Eye,
  EyeOff,
  GitBranch,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040816] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-saas-grid">
      {/* Ambient Gradient Orbs */}
      <div className="pointer-events-none fixed -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl" />

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 animate-fade-up">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-6 p-2">
          <div className="inline-flex items-center space-x-3.5 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
            <div className="h-14 w-24 rounded-xl bg-[#1e1526] border border-lime-400/25 overflow-hidden flex items-center justify-center shrink-0">
              <img src="/codemind-logo.png" alt="CodeMind AI Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-extrabold text-white tracking-tight leading-none">CodeMind AI</h1>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-lime-400/15 text-lime-300 border border-lime-400/30">
                  v2.0 Studio
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Codebase Analyzer &amp; AI Project Generator</p>
            </div>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white leading-[1.12] tracking-tight">
            Decode Codebases.
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400 bg-clip-text text-transparent">
              Ship Full-Stack Apps.
            </span>
          </h2>

          <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
            Upload a ZIP or connect GitHub to inspect AST trees, catch security flaws &amp; duplicate code, visualize architecture in React Flow, chat via FAISS RAG, or generate full-stack projects from plain English.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 transition space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <FileSearch className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">FAISS RAG + AST Analyzer</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Ruff, Tree-sitter, duplicate scan &amp; cited repository chat.
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-indigo-500/40 transition space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">AI Project Generator</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Monaco Editor, live interactive sandbox preview &amp; 1-click ZIP.
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-purple-500/40 transition space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">React Flow Diagrams</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Interactive module dependency &amp; data-flow visualization.
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-sky-500/40 transition space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <GitBranch className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">GitHub + PDF/DOCX Docs</div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Import repos cleanly and export technical architecture manuals.
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Isolated vector indexes per project &bull; Zip-Slip path guardrails &bull; JWT Auth</span>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl shadow-indigo-950/40 space-y-6">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              {mode === 'register' ? 'Create Developer Workspace' : 'Sign In to Workspace'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'register'
                ? 'Set up your isolated CodeMind AI account in seconds.'
                : 'Welcome back — enter your credentials to continue.'}
            </p>
          </div>

          <div className="flex rounded-xl bg-slate-950/90 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'login' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'register' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Murali Karthick"
                    className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="developer@codemind.ai"
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : mode === 'register' ? 'Create Developer Account' : 'Sign In to Studio'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
