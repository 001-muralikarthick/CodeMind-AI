import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSearch,
  Wand2,
  Bug,
  ShieldCheck,
  FolderGit2,
  ArrowRight,
  Activity,
  Sparkles,
  Loader2,
  Layers,
  Upload,
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

function HealthGauge({ score = 100 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const stroke = clamped >= 85 ? '#10b981' : clamped >= 65 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={radius} strokeWidth="6" className="stroke-slate-200 dark:stroke-slate-800" fill="none" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          strokeWidth="6"
          stroke={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-slate-900 dark:text-white">{clamped}</span>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService
      .getDashboardOverview()
      .then((d) => setOverview(d))
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const totals = overview?.totals || { analyzedCount: 0, generatedCount: 0, bugsDetected: 0, avgQualityScore: 100 };
  const sev = overview?.severityTotals || { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const totalSevSum = Math.max(1, sev.Critical + sev.High + sev.Medium + sev.Low);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-slate-900 via-indigo-950/90 to-slate-900 border border-indigo-500/25 shadow-xl text-white">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[11px] font-bold text-indigo-200">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>AI Engineering Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user?.name || 'Developer'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Upload repositories or connect GitHub for AST + FAISS RAG insights, or generate complete runnable full-stack applications in seconds.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => navigate('/analyzer')}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition"
            >
              <Upload className="w-4 h-4" />
              <span>Analyze Codebase</span>
            </button>
            <button
              onClick={() => navigate('/generator')}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-white text-slate-950 hover:bg-indigo-50 text-xs font-extrabold shadow-lg transition"
            >
              <Wand2 className="w-4 h-4 text-indigo-600" />
              <span>Generate New Project</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Repositories Analyzed</div>
            <div className="text-3xl font-black mt-1.5 text-slate-900 dark:text-white">{totals.analyzedCount}</div>
            <div className="text-[11px] text-emerald-500 font-semibold mt-1">ZIP &amp; GitHub RAG indexed</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
            <FileSearch className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Projects Generated</div>
            <div className="text-3xl font-black mt-1.5 text-slate-900 dark:text-white">{totals.generatedCount}</div>
            <div className="text-[11px] text-indigo-500 font-semibold mt-1">Full-stack blueprints</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 transition shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Issues Flagged</div>
            <div className="text-3xl font-black mt-1.5 text-slate-900 dark:text-white">{totals.bugsDetected}</div>
            <div className="text-[11px] text-amber-500 font-semibold mt-1">{totals.duplicatesDetected || 0} duplicate blocks</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <Bug className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-purple-500/40 transition shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Avg Code Health</div>
            <div className="text-2xl font-black mt-1.5 text-slate-900 dark:text-white">{totals.avgQualityScore}%</div>
            <div className="text-[11px] text-purple-500 font-semibold mt-1 flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>AST + Ruff Audit</span>
            </div>
          </div>
          <HealthGauge score={totals.avgQualityScore} />
        </div>
      </div>

      {/* Bug Breakdown + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Bug className="w-4 h-4 text-amber-500" />
              <span>Severity Distribution</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">{totals.bugsDetected} total</span>
          </div>

          <div className="space-y-3.5">
            {[
              { label: 'Critical', val: sev.Critical, bar: 'bg-red-500', pill: 'text-red-500 bg-red-500/10' },
              { label: 'High', val: sev.High, bar: 'bg-orange-500', pill: 'text-orange-500 bg-orange-500/10' },
              { label: 'Medium', val: sev.Medium, bar: 'bg-amber-400', pill: 'text-amber-500 bg-amber-500/10' },
              { label: 'Low', val: sev.Low, bar: 'bg-sky-400', pill: 'text-sky-500 bg-sky-500/10' },
            ].map((row) => {
              const pct = Math.round((row.val / totalSevSum) * 100);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${row.pill}`}>{row.label}</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      {row.val} <span className="text-slate-400 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${row.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            <span>Recent Developer Activity</span>
          </h3>

          {overview?.recentActivities?.length ? (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {overview.recentActivities.map((act) => (
                <div
                  key={act.activityId}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        act.type === 'analyzer'
                          ? 'bg-emerald-400'
                          : act.type === 'generator'
                          ? 'bg-indigo-400'
                          : 'bg-purple-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{act.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{act.detail}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {act.createdAt ? new Date(act.createdAt).toLocaleDateString() : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-10 text-center">
              No activity recorded yet. Analyze a ZIP/GitHub repo or generate a project to see live activity!
            </div>
          )}
        </div>
      </div>

      {/* Recent Repositories & Generated Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <FolderGit2 className="w-4 h-4 text-emerald-500" />
              <span>Recent Analyzed Repositories</span>
            </h3>
            <button onClick={() => navigate('/history')} className="text-xs text-indigo-500 font-semibold hover:underline flex items-center space-x-1">
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {overview?.recentAnalyses?.length ? (
            <div className="space-y-2.5">
              {overview.recentAnalyses.map((a) => (
                <div
                  key={a.analysisId}
                  onClick={() => navigate(`/analyzer/${a.analysisId}`)}
                  className="cursor-pointer p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 flex items-center justify-between transition"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{a.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {a.metrics?.totalFiles || 0} files &bull; {a.bugsCount} findings &bull; {a.sourceType?.toUpperCase()}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-extrabold">
                    {a.qualityScore}/100
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-8 text-center">No repositories analyzed yet.</div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Wand2 className="w-4 h-4 text-indigo-500" />
              <span>Recent Generated Projects</span>
            </h3>
            <button onClick={() => navigate('/projects')} className="text-xs text-indigo-500 font-semibold hover:underline flex items-center space-x-1">
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {overview?.recentProjects?.length ? (
            <div className="space-y-2.5">
              {overview.recentProjects.map((p) => (
                <div
                  key={p.projectId}
                  onClick={() => navigate(`/generator?projectId=${p.projectId}`)}
                  className="cursor-pointer p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 flex items-center justify-between transition"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{p.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {p.techStack?.frontend} &bull; {p.techStack?.backend} &bull; {p.filesCount} files
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 text-[10px] font-bold uppercase">
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-8 text-center">No generated projects yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
