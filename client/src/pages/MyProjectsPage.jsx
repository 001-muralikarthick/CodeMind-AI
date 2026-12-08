import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, Search, Download, Trash2, ExternalLink, Wand2, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';

export default function MyProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadProjects = async (q = search) => {
    setLoading(true);
    try {
      const list = await apiService.listProjects(q);
      setProjects(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects('');
  }, []);

  const handleDelete = async (e, pid) => {
    e.stopPropagation();
    await apiService.deleteProject(pid);
    loadProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <FolderGit2 className="w-6 h-6 text-indigo-500" />
            <span>My Generated Projects</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Open in Monaco Editor, apply AI modifications, or download runnable ZIP bundles.</p>
        </div>
        <button
          onClick={() => navigate('/generator')}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
        >
          <Wand2 className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); loadProjects(search); }}
        className="flex gap-2"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search generated projects by title or prompt..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold">
          Search
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-indigo-500" /></div>
      ) : projects.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.projectId}
              onClick={() => navigate(`/generator?projectId=${p.projectId}`)}
              className="cursor-pointer p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 flex flex-col justify-between space-y-4 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-500 text-[10px] font-bold uppercase">
                    {p.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{p.filesCount || 0} files</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{p.prompt}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {p.techStack?.frontend && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{p.techStack.frontend}</span>}
                  {p.techStack?.backend && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{p.techStack.backend}</span>}
                  {p.techStack?.database && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{p.techStack.database}</span>}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <a
                  href={apiService.getZipUrl(p.projectId)}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-bold text-emerald-500 hover:underline flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ZIP</span>
                </a>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={(e) => handleDelete(e, p.projectId)}
                    className="text-slate-400 hover:text-red-500"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-indigo-500 font-semibold flex items-center space-x-1">
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          No generated projects found. Head to AI Project Generator to build your first full-stack app!
        </div>
      )}
    </div>
  );
}
