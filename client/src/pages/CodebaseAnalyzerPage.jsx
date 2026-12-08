import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Upload,
  Github,
  FileSearch,
  Layers,
  Bug,
  Copy,
  Code2,
  MessageSquare,
  BookOpen,
  Sparkles,
  Loader2,
  Send,
  Download,
  RefreshCw,
  FileCode,
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  Package,
  Bot,
  User,
} from 'lucide-react';
import { apiService } from '../services/api';
import ArchitectureGraph from '../components/ArchitectureGraph';
import MonacoCodeViewer from '../components/MonacoCodeViewer';

const SUGGESTED_QUESTIONS = [
  'Explain how this project works.',
  'Where is the authentication logic implemented?',
  'Which file connects to the database?',
  'Explain the API flow.',
  'Identify possible bugs in this project.',
  'How does the frontend communicate with the backend?',
];

const QUICK_REPOS = [
  'pallets/flask',
  'tiangolo/fastapi',
  'expressjs/express',
];

export default function CodebaseAnalyzerPage() {
  const { analysisId } = useParams();
  const navigate = useNavigate();

  const [zipFile, setZipFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [githubUrl, setGithubUrl] = useState('');
  const [githubBranch, setGithubBranch] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [error, setError] = useState('');

  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [fileFilter, setFileFilter] = useState('');
  const [selectedFilePath, setSelectedFilePath] = useState('');

  const [explaining, setExplaining] = useState(false);
  const [fileExplanation, setFileExplanation] = useState('');

  const [bugSeverityFilter, setBugSeverityFilter] = useState('ALL');
  const [bugSearch, setBugSearch] = useState('');

  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);

  useEffect(() => {
    if (!analysisId) {
      setAnalysis(null);
      return;
    }
    setError('');
    apiService
      .getAnalysis(analysisId)
      .then((data) => {
        setAnalysis(data);
        setSelectedFilePath(data.files?.[0]?.path || '');
        setFileExplanation('');
        return apiService.getRagChat(analysisId);
      })
      .then((chat) => setChatMessages(chat?.messages || []))
      .catch((err) => setError(err.message || 'Failed to load repository analysis'));
  }, [analysisId]);

  const handleZipDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped && dropped.name.toLowerCase().endsWith('.zip')) {
      setZipFile(dropped);
      setError('');
    } else if (dropped) {
      setError('Please drop a valid .zip archive.');
    }
  };

  const handleZipUpload = async (e) => {
    e.preventDefault();
    if (!zipFile) return;
    setIsAnalyzing(true);
    setError('');
    setProgressMsg('Extracting ZIP safely, scanning AST & Ruff, building React Flow graph, and indexing FAISS vectors...');
    try {
      const res = await apiService.uploadRepoZip(zipFile);
      setAnalysis(res);
      setSelectedFilePath(res.files?.[0]?.path || '');
      navigate(`/analyzer/${res.analysisId}`);
    } catch (err) {
      setError(err.message || 'ZIP analysis failed');
    } finally {
      setIsAnalyzing(false);
      setProgressMsg('');
    }
  };

  const handleGithubImport = async (e) => {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    setIsAnalyzing(true);
    setError('');
    setProgressMsg('Fetching GitHub archive, scanning AST/Tree-sitter, and indexing FAISS RAG...');
    try {
      const res = await apiService.importGithubRepo({
        repoUrl: githubUrl.trim(),
        branch: githubBranch.trim() || null,
      });
      setAnalysis(res);
      setSelectedFilePath(res.files?.[0]?.path || '');
      navigate(`/analyzer/${res.analysisId}`);
    } catch (err) {
      setError(err.message || 'GitHub repository import failed');
    } finally {
      setIsAnalyzing(false);
      setProgressMsg('');
    }
  };

  const handleExplainFile = async () => {
    if (!analysis || !selectedFilePath) return;
    setExplaining(true);
    setFileExplanation('');
    try {
      const res = await apiService.explainFile(analysis.analysisId, selectedFilePath);
      setFileExplanation(res.explanation || '');
    } catch (err) {
      setFileExplanation(`Error explaining file: ${err.message}`);
    } finally {
      setExplaining(false);
    }
  };

  const handleSendChat = async (questionText = chatInput) => {
    const q = questionText.trim();
    if (!q || !analysis) return;
    setChatLoading(true);
    setChatInput('');
    const optimisticUser = { id: `tmp-${Date.now()}`, role: 'user', content: q };
    setChatMessages((prev) => [...prev, optimisticUser]);
    try {
      const res = await apiService.askRagChat(analysis.analysisId, q);
      setChatMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.userMessage,
        res.assistantMessage,
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: 'assistant', content: `Error: ${err.message}` },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleRegenerateDocs = async () => {
    if (!analysis) return;
    setRegenLoading(true);
    try {
      const docs = await apiService.regenerateAnalysisDocs(analysis.analysisId);
      setAnalysis((prev) => ({ ...prev, ...docs }));
    } finally {
      setRegenLoading(false);
    }
  };

  const selectedFile = useMemo(
    () => (analysis?.files || []).find((f) => f.path === selectedFilePath) || analysis?.files?.[0],
    [analysis, selectedFilePath]
  );

  const filteredFiles = useMemo(() => {
    const fLow = fileFilter.toLowerCase().trim();
    return (analysis?.files || []).filter((f) => !fLow || f.path.toLowerCase().includes(fLow));
  }, [analysis, fileFilter]);

  const filteredBugs = useMemo(() => {
    const bLow = bugSearch.toLowerCase().trim();
    return (analysis?.bugs || []).filter((b) => {
      if (bugSeverityFilter !== 'ALL' && b.severity !== bugSeverityFilter) return false;
      if (bLow && !b.file.toLowerCase().includes(bLow) && !b.message.toLowerCase().includes(bLow)) return false;
      return true;
    });
  }, [analysis, bugSeverityFilter, bugSearch]);

  const jumpToFile = (path) => {
    setSelectedFilePath(path);
    setActiveTab('explorer');
  };

  return (
    <div className="space-y-6">
      {!analysis ? (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950/35 to-slate-900 border border-emerald-500/25 text-white shadow-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-bold text-emerald-300 mb-3">
              <FileSearch className="w-3.5 h-3.5" />
              <span>AST &bull; Ruff &bull; Tree-sitter &bull; React Flow &bull; FAISS RAG</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">AI Codebase Analyzer</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Upload any project ZIP or import a GitHub repository. CodeMind AI extracts AST symbols, flags bugs &amp; duplicate code, builds interactive architecture graphs, and creates an isolated FAISS vector store for repository chat.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
              {error}
            </div>
          )}

          {isAnalyzing ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-5 shadow-xl">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
              <div className="space-y-1">
                <div className="text-base font-extrabold text-slate-900 dark:text-white">Analyzing Repository...</div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">{progressMsg}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">1. Zip-Slip Extract</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">2. AST &amp; Ruff Scan</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">3. React Flow Graph</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">4. FAISS Embeddings</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Drag & Drop ZIP Upload */}
              <form
                onSubmit={handleZipUpload}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-5 shadow-sm hover:border-emerald-500/40 transition"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Upload Project ZIP</h2>
                    <p className="text-xs text-slate-500">Zip-Slip safe extraction &bull; 25 MB compressed limit</p>
                  </div>
                </div>

                <label
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleZipDrop}
                  className={`block border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/50 dark:bg-slate-950/40'
                  }`}
                >
                  <input
                    type="file"
                    accept=".zip"
                    className="hidden"
                    onChange={(e) => setZipFile(e.target.files?.[0] || null)}
                  />
                  <Upload className="w-7 h-7 text-emerald-500 mx-auto mb-2.5" />
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {zipFile ? `Selected: ${zipFile.name}` : 'Drag & Drop a .zip codebase here, or click to browse'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Automatically excludes node_modules, .git, __pycache__, venv &amp; binary blobs
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={!zipFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white text-xs font-extrabold shadow-lg shadow-emerald-600/20 transition"
                >
                  Run Full Codebase Analysis
                </button>
              </form>

              {/* GitHub Repo Import */}
              <form
                onSubmit={handleGithubImport}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-5 shadow-sm hover:border-indigo-500/40 transition flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                      <Github className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Import GitHub Repository</h2>
                      <p className="text-xs text-slate-500">Analyze public repositories directly via GitHub REST API</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Repository URL or owner/repo
                      </label>
                      <input
                        type="text"
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                        placeholder="https://github.com/pallets/flask"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Branch (optional)
                      </label>
                      <input
                        type="text"
                        value={githubBranch}
                        onChange={(e) => setGithubBranch(e.target.value)}
                        placeholder="main"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-400 mr-1">Try sample:</span>
                    {QUICK_REPOS.map((repo) => (
                      <button
                        key={repo}
                        type="button"
                        onClick={() => setGithubUrl(repo)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:border-indigo-500 border border-transparent text-[11px] font-mono text-indigo-500 transition"
                      >
                        {repo}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!githubUrl.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 text-white text-xs font-extrabold shadow-lg shadow-indigo-600/20 transition"
                >
                  Import &amp; Analyze GitHub Repo
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* Active Analysis Workspace */
        <div className="space-y-5">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <button
                  onClick={() => navigate('/analyzer')}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-400 transition"
                  title="Analyze another repository"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h1 className="text-xl font-black text-slate-900 dark:text-white">{analysis.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-extrabold border border-emerald-500/20">
                  Health {analysis.qualityScore}/100
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {analysis.metrics?.totalFiles} files &bull; {analysis.metrics?.totalLines} LOC &bull; {analysis.ragIndex?.chunksCount || 0} FAISS vectors ({analysis.ragIndex?.embeddingModel})
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={apiService.getAnalysisDocDownloadUrl(analysis.analysisId, 'markdown')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>README.md</span>
              </a>
              <a
                href={apiService.getAnalysisDocDownloadUrl(analysis.analysisId, 'pdf')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-red-400" />
                <span>PDF Report</span>
              </a>
              <a
                href={apiService.getAnalysisDocDownloadUrl(analysis.analysisId, 'docx')}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>DOCX Report</span>
              </a>
            </div>
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1">
            {[
              { id: 'overview', label: 'Overview & Structure', icon: CheckCircle2 },
              { id: 'architecture', label: 'Architecture Diagram', icon: Layers },
              { id: 'bugs', label: `Bugs & Quality (${analysis.bugs?.length || 0})`, icon: Bug },
              { id: 'duplicates', label: 'Duplicates & Deps', icon: Copy },
              { id: 'explorer', label: 'Code & AI Explain', icon: Code2 },
              { id: 'chat', label: 'RAG Codebase Chat', icon: MessageSquare },
              { id: 'docs', label: 'Generated Docs', icon: BookOpen },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/25'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Repository Summary</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{analysis.overview}</p>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-indigo-500">Architecture Notes</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{analysis.architectureNotes}</p>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mb-2">Languages Detected</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(analysis.metrics?.languages || {}).map(([lang, cnt]) => (
                      <span key={lang} className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 text-xs font-mono font-semibold">
                        {lang}: {cnt} files
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Folder &amp; File Structure</h3>
                <div className="max-h-80 overflow-y-auto space-y-1 font-mono text-xs">
                  {(analysis.structureTree || []).map((item) => (
                    <div
                      key={item.path}
                      onClick={() => jumpToFile(item.path)}
                      className="cursor-pointer px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition"
                    >
                      <span className="truncate text-slate-700 dark:text-slate-300">{item.path}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">{item.lines}L</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <ArchitectureGraph graph={analysis.architectureGraph} onSelectFile={jumpToFile} />
            </div>
          )}

          {activeTab === 'bugs' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  type="text"
                  value={bugSearch}
                  onChange={(e) => setBugSearch(e.target.value)}
                  placeholder="Filter findings by file or message..."
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white w-full sm:w-72"
                />
                <div className="flex items-center space-x-2">
                  {['ALL', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
                    <button
                      key={sev}
                      onClick={() => setBugSeverityFilter(sev)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        bugSeverityFilter === sev
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBugs.length ? (
                <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                  {filteredBugs.map((b, i) => (
                    <div
                      key={i}
                      onClick={() => jumpToFile(b.file)}
                      className="cursor-pointer p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 flex items-start justify-between gap-3 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            b.severity === 'Critical' || b.severity === 'High'
                              ? 'bg-red-500/15 text-red-500'
                              : b.severity === 'Medium'
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-sky-500/15 text-sky-500'
                          }`}>
                            {b.severity}
                          </span>
                          <span className="font-mono text-xs font-bold text-indigo-500">{b.file}:{b.line}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {b.tool} &bull; {b.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{b.message}</p>
                      </div>
                      <span className="text-[11px] text-indigo-400 shrink-0 font-semibold">Inspect ➔</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-emerald-500 font-semibold">
                  <ShieldAlert className="w-6 h-6 mx-auto mb-2 opacity-60" />
                  Zero bugs matching the current filter!
                </div>
              )}
            </div>
          )}

          {activeTab === 'duplicates' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Duplicate Code Blocks ({analysis.duplicates?.length || 0})
                </h3>
                {analysis.duplicates?.length ? (
                  <div className="space-y-3 max-h-[480px] overflow-y-auto">
                    {analysis.duplicates.map((dup, i) => (
                      <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex flex-wrap items-center justify-between text-xs font-mono">
                          <button onClick={() => jumpToFile(dup.fileA)} className="text-indigo-500 hover:underline">
                            {dup.fileA}:{dup.lineA}
                          </button>
                          <span className="text-slate-400">matches</span>
                          <button onClick={() => jumpToFile(dup.fileB)} className="text-purple-500 hover:underline">
                            {dup.fileB}:{dup.lineB}
                          </button>
                        </div>
                        <pre className="text-[11px] font-mono bg-slate-900 text-slate-200 p-3 rounded-lg overflow-x-auto">
                          {dup.snippet}
                        </pre>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-emerald-500 py-8 text-center">No duplicate 6-line blocks found across files!</div>
                )}
              </div>

              <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <Package className="w-4 h-4 text-indigo-500" />
                  <span>Detected Dependencies</span>
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-emerald-500 mb-1.5">Python Packages</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(analysis.dependencies?.python || []).length ? (
                        analysis.dependencies.python.map((d) => (
                          <span key={d} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[11px] font-mono">{d}</span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">None detected</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-indigo-500 mb-1.5">JavaScript / npm Packages</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(analysis.dependencies?.javascript || []).length ? (
                        analysis.dependencies.javascript.map((d) => (
                          <span key={d} className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[11px] font-mono">{d}</span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">None detected</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'explorer' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 p-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-3">
                <input
                  type="text"
                  value={fileFilter}
                  onChange={(e) => setFileFilter(e.target.value)}
                  placeholder="Search files..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="max-h-[460px] overflow-y-auto space-y-1">
                  {filteredFiles.map((f) => (
                    <button
                      key={f.path}
                      onClick={() => { setSelectedFilePath(f.path); setFileExplanation(''); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono flex items-center space-x-2 transition ${
                        selectedFile?.path === f.path
                          ? 'bg-indigo-600 text-white font-bold shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{f.path}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Inspect source code &amp; explain module with AI</span>
                  <button
                    onClick={handleExplainFile}
                    disabled={explaining || !selectedFile}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-md transition"
                  >
                    {explaining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{explaining ? 'Analyzing File...' : 'Explain Selected File with AI'}</span>
                  </button>
                </div>

                {selectedFile && (
                  <MonacoCodeViewer
                    filePath={selectedFile.path}
                    language={selectedFile.language}
                    code={selectedFile.content}
                    readOnly={true}
                    height="380px"
                  />
                )}

                {fileExplanation && (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-500/30 space-y-2">
                    <div className="text-xs font-bold text-indigo-500 flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>AI Code Explanation &mdash; {selectedFile?.path}</span>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {fileExplanation}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    AI Codebase Chat (FAISS Vector RAG &bull; Project-Isolated)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Retrieves relevant code chunks from {analysis.name} and cites exact files &amp; line ranges.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 text-[10px] font-bold">
                  {analysis.ragIndex?.chunksCount || 0} Chunks Indexed
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSendChat(q)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="h-[380px] overflow-y-auto space-y-3.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {!chatMessages.length && (
                  <div className="text-xs text-slate-500 text-center py-14 space-y-2">
                    <Bot className="w-8 h-8 text-indigo-400 mx-auto opacity-70" />
                    <div>Ask any question about <strong className="text-slate-700 dark:text-slate-300">{analysis.name}</strong> or click a quick question above!</div>
                  </div>
                )}
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role !== 'user' && (
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`p-3.5 rounded-2xl text-xs space-y-2 ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white max-w-[78%] shadow-md'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 max-w-[88%]'
                      }`}
                    >
                      <pre className="whitespace-pre-wrap font-sans leading-relaxed">{msg.content}</pre>
                      {msg.sources?.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
                          {msg.sources.map((src, idx) => (
                            <button
                              key={idx}
                              onClick={() => jumpToFile(src.filePath)}
                              className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-mono text-[10px] hover:underline"
                            >
                              📄 {src.filePath}:{src.startLine}-{src.endLine}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center space-x-2 text-xs text-indigo-500 p-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching FAISS vector index &amp; generating answer...</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask how authentication, database models, or API routes work..."
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask AI</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Auto-Generated Technical Documentation &amp; README
                </h3>
                <button
                  onClick={handleRegenerateDocs}
                  disabled={regenLoading}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regenLoading ? 'animate-spin' : ''}`} />
                  <span>{regenLoading ? 'Generating...' : 'Regenerate with AI'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-200 max-h-[420px] overflow-y-auto">
                {analysis.readmeMarkdown}
              </pre>
              <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-200 max-h-[300px] overflow-y-auto">
                {analysis.apiDocsMarkdown}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
