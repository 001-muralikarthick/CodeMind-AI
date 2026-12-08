import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSearch,
  Wand2,
  FolderGit2,
  BookOpen,
  History,
  Settings,
  UserCircle,
  Cpu,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Database,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiService } from '../services/api';

const NAV_GROUPS = [
  {
    heading: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/analyzer', label: 'Codebase Analyzer', icon: FileSearch },
      { to: '/generator', label: 'AI Project Generator', icon: Wand2 },
    ],
  },
  {
    heading: 'Library & Docs',
    items: [
      { to: '/projects', label: 'My Projects', icon: FolderGit2 },
      { to: '/history', label: 'Analysis History', icon: History },
      { to: '/docs', label: 'Documentation', icon: BookOpen },
    ],
  },
  {
    heading: 'Account',
    items: [
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
];

const ROUTE_TITLES = {
  '/dashboard': 'Developer Overview',
  '/analyzer': 'AI Codebase Analyzer & RAG',
  '/generator': 'Autonomous AI Project Generator',
  '/projects': 'My Generated Projects',
  '/history': 'Repository Analysis History',
  '/docs': 'Technical Documentation Hub',
  '/settings': 'Platform Settings',
  '/profile': 'Developer Profile',
};

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState({ aiProvider: 'Connecting...', hasKey: false, databaseMode: '...' });

  useEffect(() => {
    apiService
      .getHealth()
      .then((d) => setHealth(d))
      .catch(() => setHealth({ aiProvider: 'Backend Offline', hasKey: false, databaseMode: 'offline' }));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentHeading =
    Object.entries(ROUTE_TITLES).find(([path]) => location.pathname.startsWith(path))?.[1] || 'CodeMind AI Studio';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#040816] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800/80 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => navigate('/dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-[#1e1526] border border-lime-400/30 flex items-center justify-center overflow-hidden shadow-lg shadow-lime-500/10 group-hover:scale-105 transition p-1">
              <img src="/codemind-icon.png" alt="CodeMind AI Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">CodeMind AI</span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Analyzer &amp; Generator</p>
            </div>
          </div>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {group.heading}
              </div>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center space-x-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/25'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer Diagnostics & Sign Out */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800/80 space-y-2.5">
          <div className="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800/80 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>AI Status</span>
              </span>
              <span className="flex items-center space-x-1 text-[10px] font-bold text-emerald-500">
                <span className={`w-1.5 h-1.5 rounded-full ${health.hasKey ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span>{health.hasKey ? 'Online' : 'Local'}</span>
              </span>
            </div>
            <div className="font-semibold text-slate-800 dark:text-slate-200 truncate text-[11px]">{health.aiProvider}</div>
            <div className="flex items-center space-x-1 text-[10px] text-slate-500 font-mono truncate">
              <Database className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>{health.databaseMode}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 border border-red-500/20 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area with subtle atmospheric gradient */}
      <div className="flex-1 flex flex-col min-w-0 relative bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.08),_transparent_55%)]">
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-[#040816]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">{currentHeading}</h2>
              <p className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400">
                FastAPI &bull; FAISS RAG &bull; AST &amp; Ruff &bull; React Flow &bull; Monaco Studio
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-500 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            <button
              onClick={() => navigate('/profile')}
              className="flex items-center space-x-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white text-xs font-extrabold flex items-center justify-center shadow-sm">
                {(user?.name || 'D').slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-none">{user?.name || 'Developer'}</div>
                <div className="text-[10px] text-slate-500 truncate max-w-[140px] mt-0.5">{user?.email}</div>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
