import axios from 'axios';

const API_BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api`;

export const TOKEN_KEY = 'codemind_jwt_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'Backend request failed';
    return Promise.reject(new Error(msg));
  }
);

function withTokenQuery(url) {
  const t = getStoredToken();
  return t ? `${url}?token=${encodeURIComponent(t)}` : url;
}

export const apiService = {
  // ---- Health ----
  async getHealth() {
    const { data } = await apiClient.get('/health');
    return data;
  },

  // ---- Authentication ----
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  async getMe() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.put('/auth/profile', payload);
    return data;
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch (_) {}
  },

  // ---- Dashboard ----
  async getDashboardOverview() {
    const { data } = await apiClient.get('/dashboard/overview');
    return data;
  },

  // ---- AI Codebase Analyzer ----
  async uploadRepoZip(file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post('/analyzer/upload-zip', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async importGithubRepo(payload) {
    const { data } = await apiClient.post('/analyzer/github', payload);
    return data;
  },

  async listAnalyses(q = '', source = 'all') {
    const { data } = await apiClient.get('/analyzer/list', { params: { q, source } });
    return data;
  },

  async getAnalysis(analysisId) {
    const { data } = await apiClient.get(`/analyzer/${analysisId}`);
    return data;
  },

  async explainFile(analysisId, filePath) {
    const { data } = await apiClient.post(`/analyzer/${analysisId}/explain-file`, { filePath });
    return data;
  },

  async regenerateAnalysisDocs(analysisId) {
    const { data } = await apiClient.post(`/analyzer/${analysisId}/generate-docs`);
    return data;
  },

  getAnalysisDocDownloadUrl(analysisId, fmt = 'markdown') {
    return withTokenQuery(`${API_BASE}/analyzer/${analysisId}/download-docs/${fmt}`);
  },

  async deleteAnalysis(analysisId) {
    const { data } = await apiClient.delete(`/analyzer/${analysisId}`);
    return data;
  },

  // ---- RAG Codebase Chat ----
  async getRagChat(analysisId) {
    const { data } = await apiClient.get(`/rag/${analysisId}/chat`);
    return data;
  },

  async askRagChat(analysisId, question) {
    const { data } = await apiClient.post(`/rag/${analysisId}/chat`, { question });
    return data;
  },

  // ---- AI Project Generator (5-Step Pipeline) ----
  async analyzeRequirements(prompt, screenshot = null) {
    const { data } = await apiClient.post('/generate/analyze', { prompt, screenshot });
    return data;
  },

  async analyzeScreenshot(screenshot, prompt = '') {
    const { data } = await apiClient.post('/generate/analyze-screenshot', { screenshot, prompt });
    return data;
  },

  async generateProjectPlan(prompt, techSelection, visualDesign = null) {
    const { data } = await apiClient.post('/generate/plan', { prompt, techSelection, visualDesign });
    return data;
  },

  async startGeneration(prompt, techSelection, approvedPlan, visualDesign = null, screenshot = null) {
    const { data } = await apiClient.post('/generate/start', {
      prompt,
      techSelection,
      approvedPlan,
      visualDesign,
      screenshot,
    });
    return data;
  },

  listenToPipeline(projectId, onProgress, onComplete, onError) {
    const eventSource = new EventSource(`${API_BASE}/generate/stream/${projectId}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.status === 'all-completed' || data.type === 'completed') {
          eventSource.close();
          onComplete(data.project);
        } else if (data.status === 'error' || data.type === 'error') {
          eventSource.close();
          onError(data.message || 'Generation error');
        } else {
          onProgress(data);
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setTimeout(async () => {
        try {
          const project = await apiService.getProject(projectId);
          if (project.status === 'completed') {
            onComplete(project);
          } else {
            onError('Connection to CodeMind AI stream interrupted');
          }
        } catch (_) {
          onError('Connection to CodeMind AI stream interrupted');
        }
      }, 900);
    };

    return () => eventSource.close();
  },

  async getProject(projectId) {
    const { data } = await apiClient.get(`/projects/${projectId}`);
    return data;
  },

  async listProjects(q = '') {
    const { data } = await apiClient.get('/projects/', { params: { q } });
    return data;
  },

  async saveProjectFile(projectId, filePath, content) {
    const { data } = await apiClient.put(`/projects/${projectId}/file`, { filePath, content });
    return data;
  },

  async deleteProject(projectId) {
    const { data } = await apiClient.delete(`/projects/${projectId}`);
    return data;
  },

  getZipUrl(projectId) {
    return withTokenQuery(`${API_BASE}/projects/${projectId}/download/zip`);
  },

  getPdfUrl(projectId) {
    return withTokenQuery(`${API_BASE}/projects/${projectId}/download/pdf`);
  },

  getDocxUrl(projectId) {
    return withTokenQuery(`${API_BASE}/projects/${projectId}/download/docx`);
  },

  getBundleUrl(projectId) {
    return withTokenQuery(`${API_BASE}/projects/${projectId}/download/bundle`);
  },

  getMarkdownUrl(projectId) {
    return withTokenQuery(`${API_BASE}/projects/${projectId}/download/markdown`);
  },

  async getTechAdvice(tech) {
    const { data } = await apiClient.get('/generate/advisor', { params: { tech } });
    return data;
  },

  async getAllTechAdvice() {
    const { data } = await apiClient.get('/generate/advisor');
    return data;
  },

  async modifyProject(projectId, instruction) {
    const { data } = await apiClient.post(`/projects/${projectId}/modify`, { instruction });
    return data;
  },

  async getCodeQuality(projectId) {
    const { data } = await apiClient.get(`/projects/${projectId}/quality`);
    return data;
  },

  async runAIDebugger(projectId) {
    const { data } = await apiClient.post(`/projects/${projectId}/debugger`);
    return data;
  },
};
