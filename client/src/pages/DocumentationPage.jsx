import React, { useEffect, useState } from 'react';
import { BookOpen, Download, FileText, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';

export default function DocumentationPage() {
  const [analyses, setAnalyses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState('');
  const [selectedTitle, setSelectedTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiService.listAnalyses(), apiService.listProjects()])
      .then(([a, p]) => {
        setAnalyses(a || []);
        setProjects(p || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const previewAnalysis = async (id, title) => {
    const detail = await apiService.getAnalysis(id);
    setSelectedTitle(title);
    setSelectedDoc(`${detail.readmeMarkdown || ''}\n\n---\n\n${detail.apiDocsMarkdown || ''}`);
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 animate-spin text-indigo-500" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
          <BookOpen className="w-6 h-6 text-purple-500" />
          <span>Documentation Hub</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Export auto-generated README, Technical Architecture, and API manuals (Markdown, PDF, DOCX).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-500">Analyzed Repository Docs</h2>
            {analyses.length ? (
              analyses.map((a) => (
                <div key={a.analysisId} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{a.name}</span>
                    <button
                      onClick={() => previewAnalysis(a.analysisId, a.name)}
                      className="text-[11px] text-indigo-500 font-semibold hover:underline"
                    >
                      Preview
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={apiService.getAnalysisDocDownloadUrl(a.analysisId, 'markdown')} className="text-[10px] px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 font-bold flex items-center gap-1">
                      <Download className="w-3 h-3" /> MD
                    </a>
                    <a href={apiService.getAnalysisDocDownloadUrl(a.analysisId, 'pdf')} className="text-[10px] px-2 py-1 rounded bg-red-500/10 text-red-400 font-bold flex items-center gap-1">
                      <Download className="w-3 h-3" /> PDF
                    </a>
                    <a href={apiService.getAnalysisDocDownloadUrl(a.analysisId, 'docx')} className="text-[10px] px-2 py-1 rounded bg-blue-500/10 text-blue-400 font-bold flex items-center gap-1">
                      <Download className="w-3 h-3" /> DOCX
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500">No analyzed repo documentation yet.</div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-500">Generated Project Manuals</h2>
            {projects.length ? (
              projects.map((p) => (
                <div key={p.projectId} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{p.title}</div>
                  <div className="flex flex-wrap gap-2">
                    <a href={apiService.getMarkdownUrl(p.projectId)} className="text-[10px] px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 font-bold flex items-center gap-1">
                      <FileText className="w-3 h-3" /> MD
                    </a>
                    <a href={apiService.getPdfUrl(p.projectId)} className="text-[10px] px-2 py-1 rounded bg-red-500/10 text-red-400 font-bold flex items-center gap-1">
                      <Download className="w-3 h-3" /> PDF
                    </a>
                    <a href={apiService.getDocxUrl(p.projectId)} className="text-[10px] px-2 py-1 rounded bg-blue-500/10 text-blue-400 font-bold flex items-center gap-1">
                      <Download className="w-3 h-3" /> DOCX
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500">No generated project docs yet.</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            {selectedTitle ? `Documentation Preview: ${selectedTitle}` : 'Select "Preview" on an analyzed repository'}
          </h3>
          <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-300 h-[500px] overflow-y-auto">
            {selectedDoc || 'Click Preview next to any analyzed repository to read its AI-generated README and API docs.'}
          </pre>
        </div>
      </div>
    </div>
  );
}
