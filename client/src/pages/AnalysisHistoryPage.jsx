import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Search, Trash2, ExternalLink, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';

export default function AnalysisHistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async (q = search, src = source) => {
    setLoading(true);
    try {
      const list = await apiService.listAnalyses(q, src);
      setAnalyses(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('', 'all');
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await apiService.deleteAnalysis(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
          <History className="w-6 h-6 text-emerald-500" />
          <span>Codebase Analysis History</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Search past ZIP uploads and GitHub scans, reopen React Flow diagrams, or resume FAISS RAG chat.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); load(e.target.value, source); }}
            placeholder="Search repository name..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'zip', 'github'].map((s) => (
            <button
              key={s}
              onClick={() => { setSource(s); load(search, s); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase ${
                source === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-indigo-500" /></div>
      ) : analyses.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Repository</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Files / LOC</th>
                <th className="py-3 px-4">Bugs</th>
                <th className="py-3 px-4">Health</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {analyses.map((a) => (
                <tr
                  key={a.analysisId}
                  onClick={() => navigate(`/analyzer/${a.analysisId}`)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{a.name}</td>
                  <td className="py-3.5 px-4 uppercase font-mono text-[10px] text-indigo-500">{a.sourceType}</td>
                  <td className="py-3.5 px-4 text-slate-500">{a.metrics?.totalFiles || 0} / {a.metrics?.totalLines || 0}</td>
                  <td className="py-3.5 px-4 font-bold text-amber-500">{a.bugsCount}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">
                      {a.qualityScore}/100
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-3">
                    <button onClick={(e) => handleDelete(e, a.analysisId)} className="text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                    <ExternalLink className="w-4 h-4 inline text-indigo-500" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          No analysis history matches your filter.
        </div>
      )}
    </div>
  );
}
