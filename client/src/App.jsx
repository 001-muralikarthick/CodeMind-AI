import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import SidebarLayout from './components/SidebarLayout';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import CodebaseAnalyzerPage from './pages/CodebaseAnalyzerPage';
import ProjectGeneratorPage from './pages/ProjectGeneratorPage';
import MyProjectsPage from './pages/MyProjectsPage';
import DocumentationPage from './pages/DocumentationPage';
import AnalysisHistoryPage from './pages/AnalysisHistoryPage';
import SettingsPage from './pages/SettingsPage';
import ProfilePage from './pages/ProfilePage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <AuthPage initialMode="login" />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <AuthPage initialMode="register" />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <SidebarLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="analyzer" element={<CodebaseAnalyzerPage />} />
              <Route path="analyzer/:analysisId" element={<CodebaseAnalyzerPage />} />
              <Route path="generator" element={<ProjectGeneratorPage />} />
              <Route path="projects" element={<MyProjectsPage />} />
              <Route path="docs" element={<DocumentationPage />} />
              <Route path="history" element={<AnalysisHistoryPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
