/**
 * Multi-Stack Code Generator Service
 * Supports genuinely distinct Frontend frameworks (React, Vue 3, Angular 18, Vanilla HTML/CSS/JS)
 * paired cleanly with any Backend stack (Node.js + Express :5001, Python FastAPI/Django :8001, Java Spring Boot :8081).
 */

function slugify(text = 'project') {
  return String(text).toLowerCase().trim().replace(/[\s\W-]+/g, '-') || 'codemind-app';
}

function formatLabel(name = '') {
  return String(name)
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export function resolveBackendPort(backendChoice = '') {
  const b = String(backendChoice).toLowerCase();
  if (b.includes('java') || b.includes('spring')) return 8081;
  if (b.includes('python') || b.includes('fastapi') || b.includes('django')) return 8001;
  return 5001;
}

function toPluralKey(rawName = '') {
  const s = String(rawName || '').toLowerCase().trim();
  if (!s) return 'items';
  if (s.endsWith('ies') || s.endsWith('ses') || (s.endsWith('s') && !s.endsWith('ss'))) return s;
  if (s.endsWith('y') && !/[aeiou]y$/.test(s)) return s.slice(0, -1) + 'ies';
  if (/(s|x|z|ch|sh)$/.test(s)) return s + 'es';
  return s + 's';
}

function resolveUiTheme(title = '', prompt = '', visualDesign = null) {
  const d = `${title} ${prompt} ${visualDesign?.domain || ''}`.toLowerCase();
  const ds = visualDesign?.designSystem || {};
  const ls = visualDesign?.layoutStructure || {};

  // Honor uploaded UI screenshot / AI Vision theme when provided
  const visionTheme = ds.theme ? String(ds.theme).toLowerCase() : '';
  const hasSidebarVision = Boolean(ls?.sidebar?.present);

  let base;
  if (d.includes('hospital') || d.includes('clinic') || d.includes('patient') || d.includes('doctor')) {
    base = { isLight: true, accent: '#059669', accentClass: 'bg-emerald-600 hover:bg-emerald-500 text-white', hero: 'from-emerald-600 to-teal-700', pageBg: 'bg-slate-50 text-slate-900', cardBg: 'bg-white border-slate-200', inputBg: 'bg-slate-50 border-slate-300 text-slate-900', layout: 'sidebar' };
  } else if (d.includes('school') || d.includes('student') || d.includes('library') || d.includes('course') || d.includes('academy') || d.includes('bootcamp') || d.includes('mentor') || d.includes('lms')) {
    base = { isLight: true, accent: '#4f46e5', accentClass: 'bg-indigo-600 hover:bg-indigo-500 text-white', hero: 'from-indigo-600 to-violet-700', pageBg: 'bg-slate-50 text-slate-900', cardBg: 'bg-white border-slate-200', inputBg: 'bg-slate-50 border-slate-300 text-slate-900', layout: 'sidebar' };
  } else if (d.includes('ev ') || d.includes('charging') || d.includes('voltgrid') || d.includes('energy') || d.includes('iot')) {
    base = { isLight: false, accent: '#10b981', accentClass: 'bg-emerald-600 hover:bg-emerald-500 text-white', hero: 'from-emerald-600 via-teal-700 to-cyan-800', pageBg: 'bg-[#0B1120] text-slate-100', cardBg: 'bg-slate-900/90 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'sidebar' };
  } else if (d.includes('movie') || d.includes('cinema') || d.includes('ticket') || d.includes('cinetix')) {
    base = { isLight: false, accent: '#e11d48', accentClass: 'bg-rose-600 hover:bg-rose-500 text-white', hero: 'from-rose-600 via-fuchsia-700 to-zinc-900', pageBg: 'bg-zinc-950 text-white', cardBg: 'bg-zinc-900 border-zinc-800', inputBg: 'bg-zinc-950 border-zinc-800 text-white', layout: 'storefront' };
  } else if (d.includes('hotel') || d.includes('real estate') || d.includes('property') || d.includes('travel')) {
    base = { isLight: true, accent: '#0284c7', accentClass: 'bg-sky-600 hover:bg-sky-500 text-white', hero: 'from-sky-600 to-teal-700', pageBg: 'bg-stone-50 text-stone-900', cardBg: 'bg-white border-stone-200', inputBg: 'bg-stone-50 border-stone-300 text-stone-900', layout: 'storefront' };
  } else if (d.includes('food') || d.includes('restaurant') || d.includes('tastedash')) {
    base = { isLight: false, accent: '#f59e0b', accentClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950', hero: 'from-amber-500 to-orange-600', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'storefront' };
  } else if (d.includes('e-commerce') || d.includes('ecommerce') || d.includes('shopping') || d.includes('novamarket') || d.includes('storefront')) {
    base = { isLight: false, accent: '#6366f1', accentClass: 'bg-indigo-600 hover:bg-indigo-500 text-white', hero: 'from-indigo-600 to-purple-700', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'storefront' };
  } else if (d.includes('cricket') || d.includes('cricpulse')) {
    base = { isLight: false, accent: '#10b981', accentClass: 'bg-emerald-600 hover:bg-emerald-500 text-white', hero: 'from-emerald-600 to-green-800', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'workspace' };
  } else if (d.includes('gym') || d.includes('fitness') || d.includes('fitpulse')) {
    base = { isLight: false, accent: '#f59e0b', accentClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950', hero: 'from-amber-500 to-orange-700', pageBg: 'bg-neutral-950 text-white', cardBg: 'bg-neutral-900 border-neutral-800', inputBg: 'bg-neutral-950 border-neutral-800 text-white', layout: 'workspace' };
  } else {
    base = { isLight: false, accent: '#6366f1', accentClass: 'bg-indigo-600 hover:bg-indigo-500 text-white', hero: 'from-indigo-600 to-purple-700', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'workspace' };
  }

  if (visionTheme === 'light') {
    base.isLight = true;
    base.pageBg = 'bg-slate-50 text-slate-900';
    base.cardBg = 'bg-white border-slate-200';
    base.inputBg = 'bg-slate-50 border-slate-300 text-slate-900';
  } else if (visionTheme === 'dark') {
    base.isLight = false;
    base.pageBg = 'bg-[#0B1120] text-slate-100';
    base.cardBg = 'bg-slate-900/90 border-slate-800';
    base.inputBg = 'bg-slate-950 border-slate-800 text-white';
  }
  if (hasSidebarVision) {
    base.layout = 'sidebar';
  }
  if (ds.primaryColor) {
    base.accent = ds.primaryColor;
  }
  return base;
}

function extractEntitySpecs(blueprint) {
  const seedCols = blueprint?.seedStore?.collections || {};
  const schemaCols = blueprint?.schemaDesign?.collections || [];
  const specs = [];
  const seenKeys = new Set();

  for (const col of schemaCols) {
    const rawName = String(col.name || '').toLowerCase().trim();
    const pluralKey = toPluralKey(rawName);
    if (!rawName || rawName === 'user' || rawName === 'users' || rawName === 'menuitem' || rawName === 'menuitems') continue;
    if (seenKeys.has(pluralKey)) continue;
    const fields = (col.fields || [])
      .map((f) => ({ name: f.name, label: formatLabel(f.name), type: String(f.type || 'String') }))
      .filter((f) => f.name && !['_id', 'createdAt', 'updatedAt', 'createdBy', 'password', 'user', 'teamA', 'teamB', 'orderItems', 'shippingAddress', 'paymentResult'].includes(f.name));
    if (fields.length > 0) {
      seenKeys.add(pluralKey);
      const singular = rawName.endsWith('s') ? rawName.slice(0, -1) : rawName;
      const seedRows = Array.isArray(seedCols[pluralKey]) ? seedCols[pluralKey] : (Array.isArray(seedCols[rawName]) ? seedCols[rawName] : []);
      specs.push({
        key: pluralKey,
        label: singular.charAt(0).toUpperCase() + singular.slice(1),
        description: col.description || `Manage ${pluralKey}`,
        fields: fields.slice(0, 5),
        seedRows: seedRows.slice(0, 6),
      });
    }
  }

  if (specs.length === 0) {
    for (const [colKey, rows] of Object.entries(seedCols)) {
      const pluralKey = toPluralKey(colKey);
      if (pluralKey === 'users' || pluralKey === 'menuitems' || seenKeys.has(pluralKey)) continue;
      seenKeys.add(pluralKey);
      const sample = rows?.[0] || { title: 'Sample', status: 'Active' };
      const fields = Object.keys(sample)
        .filter((k) => !['_id', 'createdAt', 'updatedAt', 'createdBy', 'teamAScore', 'teamBScore'].includes(k))
        .slice(0, 5)
        .map((k) => ({
          name: k,
          label: formatLabel(k),
          type: typeof sample[k] === 'number' ? 'Number' : 'String',
        }));
      const singular = pluralKey.endsWith('s') ? pluralKey.slice(0, -1) : pluralKey;
      specs.push({
        key: pluralKey,
        label: singular.charAt(0).toUpperCase() + singular.slice(1),
        description: `Manage ${pluralKey}`,
        fields: fields.length ? fields : [{ name: 'title', label: 'Title', type: 'String' }],
        seedRows: Array.isArray(rows) ? rows.slice(0, 6) : [],
      });
    }
  }

  if (specs.length === 0) {
    specs.push({
      key: 'items',
      label: 'Item',
      description: 'Domain records',
      fields: [
        { name: 'title', label: 'Title', type: 'String' },
        { name: 'category', label: 'Category', type: 'String' },
        { name: 'status', label: 'Status', type: 'String' },
      ],
      seedRows: [
        { _id: 'seed-1', title: 'Primary Record #1', category: 'Featured', status: 'Active' },
        { _id: 'seed-2', title: 'Primary Record #2', category: 'Standard', status: 'Active' },
      ],
    });
  }
  return specs;
}

function buildSharedApiJs() {
  return `const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: \`Bearer \${token}\` } : {})
  };
};

async function parseResponse(res, fallback = 'Request failed') {
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    if (res.status === 500 && !text) {
      throw new Error('Backend server is unreachable. Please start the backend service.');
    }
    throw new Error(data?.message || data?.detail || \`\${fallback} (HTTP \${res.status})\`);
  }
  return data;
}

export const api = {
  async login(email, password) {
    const res = await fetch(\`\${API_BASE}/auth/login\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return parseResponse(res, 'Login failed');
  },
  async register(name, email, password) {
    const res = await fetch(\`\${API_BASE}/auth/register\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return parseResponse(res, 'Registration failed');
  },
  async list(collection, search = '') {
    const qs = search ? \`?search=\${encodeURIComponent(search)}&keyword=\${encodeURIComponent(search)}\` : '';
    const res = await fetch(\`\${API_BASE}/\${collection}\${qs}\`, { headers: getHeaders() });
    return parseResponse(res, \`Failed to load \${collection}\`);
  },
  async create(collection, payload) {
    const res = await fetch(\`\${API_BASE}/\${collection}\`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return parseResponse(res, \`Failed to create record\`);
  },
  async update(collection, id, payload) {
    const res = await fetch(\`\${API_BASE}/\${collection}/\${id}\`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return parseResponse(res, \`Failed to update record\`);
  },
  async remove(collection, id) {
    const res = await fetch(\`\${API_BASE}/\${collection}/\${id}\`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return parseResponse(res, \`Failed to delete record\`);
  }
};
`;
}

function buildVueClientFiles(blueprint, backendPort) {
  const title = blueprint.title || 'CodeMind Vue App';
  const slug = slugify(title);
  const overview = blueprint.requirementsAnalysis?.overview || `Full-stack ${title} built with Vue 3 + Tailwind CSS.`;
  const theme = resolveUiTheme(title, blueprint.prompt || '', blueprint.visualDesign || null);
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';
  const demoUserEmail = blueprint?.seedStore?.users?.[1]?.email || 'user@app.com';
  const visionKpis = blueprint?.visualDesign?.layoutStructure?.kpiCards || [];

  const pkgJson = JSON.stringify({
    name: `${slug}-vue-client`,
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: { vue: '^3.4.38' },
    devDependencies: {
      '@vitejs/plugin-vue': '^5.1.2',
      vite: '^5.4.8',
      tailwindcss: '^3.4.13',
      postcss: '^8.4.47',
      autoprefixer: '^10.4.20',
    },
  }, null, 2);

  const viteCfg = `import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:${backendPort}',
        changeOrigin: true
      }
    }
  }
});
`;

  const appVue = `<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { api } from './services/api';

const APP_TITLE = ${JSON.stringify(title)};
const APP_OVERVIEW = ${JSON.stringify(overview)};
const DEMO_ADMIN_EMAIL = ${JSON.stringify(demoEmail)};
const DEMO_USER_EMAIL = ${JSON.stringify(demoUserEmail)};
const ENTITIES = ${JSON.stringify(entities)};
const LAYOUT_TYPE = ${JSON.stringify(theme.layout)};
const VISION_KPIS = ${JSON.stringify(visionKpis)};

const activeTab = ref('overview');
const user = ref(null);
const authOpen = ref(false);
const authMode = ref('login');
const authForm = ref({ name: '', email: '', password: '', role: 'user' });
const counts = ref(Object.fromEntries(ENTITIES.map((e) => [e.key, (e.seedRows || []).length])));
const items = ref([]);
const search = ref('');
const loading = ref(false);
const toast = ref(null);

const modalOpen = ref(false);
const editingId = ref(null);
const formData = ref({});

const activeEntity = computed(() => ENTITIES.find((e) => e.key === activeTab.value) || ENTITIES[0]);

function showToast(type, message) {
  toast.value = { type, message };
  setTimeout(() => { toast.value = null; }, 3200);
}

function restoreAuth() {
  try {
    const saved = localStorage.getItem('user');
    const tok = localStorage.getItem('token');
    if (saved && tok) user.value = JSON.parse(saved);
  } catch {}
}

function openAuth(mode = 'login') {
  authMode.value = mode;
  authForm.value = { name: '', email: '', password: '', role: 'user' };
  authOpen.value = true;
}

function fillDemoCreds(role) {
  authMode.value = 'login';
  authForm.value.email = role === 'admin' ? DEMO_ADMIN_EMAIL : DEMO_USER_EMAIL;
  authForm.value.password = 'password123';
}

async function loadCounts() {
  const next = { ...counts.value };
  for (const ent of ENTITIES) {
    try {
      const rows = await api.list(ent.key);
      if (Array.isArray(rows)) next[ent.key] = rows.length;
    } catch {
      next[ent.key] = next[ent.key] ?? (ent.seedRows || []).length;
    }
  }
  counts.value = next;
}

async function loadItems() {
  const ent = activeEntity.value;
  if (!ent) return;
  loading.value = true;
  try {
    const data = await api.list(ent.key, search.value);
    items.value = Array.isArray(data) ? data : (ent.seedRows || []);
  } catch {
    const q = search.value.trim().toLowerCase();
    const fallback = ent.seedRows || [];
    items.value = q ? fallback.filter((r) => JSON.stringify(r).toLowerCase().includes(q)) : fallback;
  } finally {
    loading.value = false;
  }
}

watch([activeTab, search], () => {
  if (activeTab.value === 'overview') loadCounts();
  loadItems();
});

onMounted(async () => {
  restoreAuth();
  await loadCounts();
  await loadItems();
});

function openCreate() {
  if (!localStorage.getItem('token')) {
    showToast('error', 'Please sign in or create an account to add records');
    openAuth('login');
    return;
  }
  editingId.value = null;
  const blank = {};
  activeEntity.value.fields.forEach((f) => { blank[f.name] = ''; });
  formData.value = blank;
  modalOpen.value = true;
}

function openEdit(item) {
  if (!localStorage.getItem('token')) {
    showToast('error', 'Please sign in to edit records');
    openAuth('login');
    return;
  }
  editingId.value = item._id || item.id;
  const filled = {};
  activeEntity.value.fields.forEach((f) => { filled[f.name] = item[f.name] ?? ''; });
  formData.value = filled;
  modalOpen.value = true;
}

async function saveRecord() {
  try {
    if (editingId.value) {
      await api.update(activeEntity.value.key, editingId.value, formData.value);
      showToast('success', activeEntity.value.label + ' updated!');
    } else {
      await api.create(activeEntity.value.key, formData.value);
      showToast('success', activeEntity.value.label + ' created!');
    }
    modalOpen.value = false;
    await loadCounts();
    await loadItems();
  } catch (err) {
    showToast('error', err.message);
    if (String(err.message).toLowerCase().includes('authorized')) openAuth('login');
  }
}

async function deleteRecord(id) {
  if (!localStorage.getItem('token')) {
    showToast('error', 'Please sign in to delete records');
    openAuth('login');
    return;
  }
  try {
    await api.remove(activeEntity.value.key, id);
    showToast('success', activeEntity.value.label + ' deleted');
    await loadCounts();
    await loadItems();
  } catch (err) {
    showToast('error', err.message);
  }
}

async function submitAuth() {
  try {
    const res = authMode.value === 'login'
      ? await api.login(authForm.value.email, authForm.value.password)
      : await api.register(authForm.value.name, authForm.value.email, authForm.value.password);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res));
    user.value = res;
    authOpen.value = false;
    showToast('success', (authMode.value === 'register' ? 'Account created! Welcome ' : 'Signed in as ') + res.name);
  } catch (err) {
    showToast('error', err.message);
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  user.value = null;
}
</script>

<template>
  <div class="min-h-screen ${theme.pageBg} flex ${theme.layout === 'sidebar' ? 'flex-col md:flex-row' : 'flex-col'} font-sans">
    <!-- Sidebar Layout when domain/screenshot is SaaS/EdTech/Clinic/EV -->
    <aside v-if="LAYOUT_TYPE === 'sidebar'" class="w-full md:w-64 shrink-0 bg-[#0F172A] text-white border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between p-4">
      <div class="space-y-6">
        <button @click="activeTab = 'overview'" class="flex items-center space-x-2.5 text-left w-full">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${theme.hero} flex items-center justify-center text-white font-black text-sm shadow">V</div>
          <div>
            <div class="font-black text-sm tracking-tight leading-tight">{{ APP_TITLE.split('-')[0].trim() }}</div>
            <div class="text-[10px] text-emerald-400 font-semibold">Vue 3 Studio</div>
          </div>
        </button>

        <nav class="flex md:flex-col gap-1.5 overflow-x-auto">
          <button
            @click="activeTab = 'overview'"
            :class="['px-3.5 py-2.5 rounded-xl text-xs font-bold text-left transition whitespace-nowrap', activeTab === 'overview' ? '${theme.accentClass}' : 'text-slate-300 hover:bg-slate-800']"
          >Overview</button>
          <button
            v-for="ent in ENTITIES"
            :key="ent.key"
            @click="activeTab = ent.key"
            :class="['px-3.5 py-2.5 rounded-xl text-xs font-bold text-left transition whitespace-nowrap flex items-center justify-between', activeTab === ent.key ? '${theme.accentClass}' : 'text-slate-300 hover:bg-slate-800']"
          >
            <span>{{ ent.label }}s</span>
            <span class="text-[10px] opacity-75 ml-2">{{ counts[ent.key] ?? 0 }}</span>
          </button>
        </nav>
      </div>

      <div class="pt-4 mt-4 border-t border-slate-800 flex flex-col gap-2">
        <template v-if="user">
          <div class="text-xs font-bold text-white truncate">{{ user.name }}</div>
          <div class="text-[10px] uppercase tracking-wider text-slate-400">{{ user.role || 'member' }}</div>
          <button @click="logout" class="w-full py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:text-white">Sign Out</button>
        </template>
        <template v-else>
          <button @click="openAuth('login')" class="w-full py-2 rounded-xl text-xs font-bold ${theme.accentClass}">Sign In</button>
          <button @click="openAuth('register')" class="w-full py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-800">Create Account</button>
        </template>
      </div>
    </aside>

    <!-- Top Navbar for Storefront / Workspace layouts -->
    <nav v-else class="border-b ${theme.isLight ? 'bg-white/95 border-slate-200' : 'bg-slate-900/90 border-slate-800'} sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button @click="activeTab = 'overview'" class="flex items-center space-x-2.5 text-left">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${theme.hero} flex items-center justify-center text-white font-black text-sm shadow">V</div>
          <span class="font-black text-base tracking-tight">{{ APP_TITLE.split('-')[0].trim() }}</span>
          <span class="hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">Vue 3</span>
        </button>

        <div class="flex items-center space-x-1.5 overflow-x-auto">
          <button
            @click="activeTab = 'overview'"
            :class="['px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap', activeTab === 'overview' ? '${theme.accentClass}' : 'opacity-70 hover:opacity-100']"
          >Overview</button>
          <button
            v-for="ent in ENTITIES"
            :key="ent.key"
            @click="activeTab = ent.key"
            :class="['px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap', activeTab === ent.key ? '${theme.accentClass}' : 'opacity-70 hover:opacity-100']"
          >{{ ent.label }}s</button>
        </div>

        <div class="flex items-center space-x-2 shrink-0">
          <template v-if="user">
            <span class="hidden md:inline text-xs font-semibold opacity-75">Hi, {{ user.name }}</span>
            <button @click="logout" class="px-3 py-1.5 rounded-xl border text-xs font-bold ${theme.isLight ? 'border-slate-300' : 'border-slate-700'}">Sign Out</button>
          </template>
          <template v-else>
            <button @click="openAuth('login')" class="px-3 py-1.5 rounded-xl border text-xs font-bold ${theme.isLight ? 'border-slate-300' : 'border-slate-700'}">Sign In</button>
            <button @click="openAuth('register')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold ${theme.accentClass}">Create Account</button>
          </template>
        </div>
      </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <template v-if="activeTab === 'overview'">
        <!-- Sidebar SaaS Executive View -->
        <template v-if="LAYOUT_TYPE === 'sidebar'">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 class="text-2xl sm:text-3xl font-black tracking-tight">{{ APP_TITLE }}</h1>
              <p class="text-xs opacity-70 mt-1 max-w-2xl">{{ APP_OVERVIEW }}</p>
            </div>
            <button @click="openCreate" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow ${theme.accentClass} shrink-0 self-start sm:self-auto">+ Add {{ activeEntity.label }}</button>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div v-for="(ent, i) in ENTITIES.slice(0, 4)" :key="ent.key" @click="activeTab = ent.key" class="cursor-pointer p-5 rounded-2xl border ${theme.cardBg} shadow-sm hover:border-indigo-500/50 transition">
              <div class="text-xs opacity-70 font-semibold">{{ VISION_KPIS[i]?.title || ('Total ' + ent.label + 's') }}</div>
              <div class="text-3xl font-black mt-1">{{ counts[ent.key] ?? 0 }}</div>
              <div class="text-[11px] text-emerald-500 font-semibold mt-1">{{ VISION_KPIS[i]?.change || 'Active records' }}</div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-8 border rounded-2xl p-5 ${theme.cardBg} space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-sm font-extrabold">{{ activeEntity.label }} Directory</h2>
                <button @click="activeTab = activeEntity.key" class="text-xs font-bold text-indigo-500">Manage All →</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="item in items.slice(0, 4)" :key="item._id || item.id" class="p-4 rounded-xl border ${theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'} space-y-2">
                  <div class="font-bold text-sm truncate">{{ item[activeEntity.fields[0].name] || 'Record' }}</div>
                  <div v-for="f in activeEntity.fields.slice(1, 3)" :key="f.name" class="flex justify-between text-xs opacity-75">
                    <span>{{ f.label }}</span><span class="font-semibold">{{ item[f.name] ?? '—' }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="lg:col-span-4 border rounded-2xl p-5 ${theme.cardBg} space-y-3">
              <h2 class="text-sm font-extrabold">Modules & Quick Access</h2>
              <div v-for="ent in ENTITIES" :key="ent.key" @click="activeTab = ent.key" class="cursor-pointer p-3 rounded-xl border ${theme.isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-slate-800 hover:bg-slate-950'} flex items-center justify-between">
                <div>
                  <div class="text-xs font-bold">{{ ent.label }}s</div>
                  <div class="text-[11px] opacity-65">{{ ent.description }}</div>
                </div>
                <span class="text-xs font-black px-2.5 py-1 rounded-lg ${theme.accentClass}">{{ counts[ent.key] ?? 0 }}</span>
              </div>
            </div>
          </div>
        </template>

        <!-- Storefront / Workspace View -->
        <template v-else>
          <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${theme.hero} text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-2 max-w-2xl">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 border border-white/15">VUE 3 + TAILWIND ARCHITECTURE</span>
              <h1 class="text-2xl sm:text-4xl font-black tracking-tight">{{ APP_TITLE }}</h1>
              <p class="text-xs sm:text-sm text-white/85">{{ APP_OVERVIEW }}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button @click="activeTab = ENTITIES[0].key" class="px-5 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs shadow-lg">
                Open {{ ENTITIES[0].label }}s →
              </button>
              <button v-if="!user" @click="openAuth('register')" class="px-5 py-3 rounded-2xl bg-black/35 border border-white/25 text-white font-extrabold text-xs">
                Create Account
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="ent in ENTITIES"
              :key="ent.key"
              @click="activeTab = ent.key"
              class="cursor-pointer p-5 rounded-2xl border ${theme.cardBg} shadow-sm flex items-center justify-between"
            >
              <div>
                <div class="text-xs opacity-70 font-semibold">Total {{ ent.label }}s</div>
                <div class="text-3xl font-black mt-1">{{ counts[ent.key] ?? 0 }}</div>
                <div class="text-[11px] opacity-60 mt-1">{{ ent.description }}</div>
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-xl ${theme.accentClass}">View</span>
            </div>
          </div>
        </template>
      </template>

      <template v-else>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${theme.isLight ? 'border-slate-200' : 'border-slate-800'}">
          <div>
            <h2 class="text-2xl font-black">{{ activeEntity.label }} Management</h2>
            <p class="text-xs opacity-70 mt-1">{{ activeEntity.description }}</p>
          </div>
          <button @click="openCreate" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow ${theme.accentClass} self-start sm:self-auto">+ Add {{ activeEntity.label }}</button>
        </div>

        <div class="flex items-center justify-between gap-3">
          <input v-model="search" type="text" placeholder="Search records..." class="max-w-md w-full border rounded-xl px-4 py-2.5 text-xs ${theme.inputBg}" />
          <span class="text-xs opacity-60 font-mono">{{ items.length }} record(s)</span>
        </div>

        <!-- Table structure for Medical/Academic vs Cards/Showcase -->
        <div v-if="LAYOUT_TYPE === 'table'" class="border rounded-2xl overflow-x-auto ${theme.cardBg}">
          <table class="w-full text-left text-xs">
            <thead class="border-b ${theme.isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800 text-slate-400'} uppercase text-[10px]">
              <tr>
                <th v-for="f in activeEntity.fields" :key="f.name" class="py-3 px-4">{{ f.label }}</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y ${theme.isLight ? 'divide-slate-200' : 'divide-slate-800'}">
              <tr v-for="item in items" :key="item._id || item.id">
                <td v-for="f in activeEntity.fields" :key="f.name" class="py-3 px-4">{{ item[f.name] ?? '—' }}</td>
                <td class="py-3 px-4 text-right space-x-2">
                  <button @click="openEdit(item)" class="text-xs font-bold text-indigo-500">Edit</button>
                  <button @click="deleteRecord(item._id || item.id)" class="text-xs font-bold text-red-500">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="item in items" :key="item._id || item.id" class="p-5 border rounded-2xl ${theme.cardBg} space-y-3 flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-sm font-extrabold">{{ item[activeEntity.fields[0].name] || 'Untitled' }}</h3>
                <div class="flex items-center space-x-2 text-xs">
                  <button @click="openEdit(item)" class="font-bold opacity-75 hover:opacity-100">Edit</button>
                  <button @click="deleteRecord(item._id || item.id)" class="font-bold text-red-400">Delete</button>
                </div>
              </div>
              <div class="mt-3 space-y-1 text-xs opacity-80">
                <div v-for="f in activeEntity.fields.slice(1)" :key="f.name" class="flex justify-between">
                  <span class="opacity-65">{{ f.label }}:</span>
                  <span class="font-medium">{{ item[f.name] ?? '—' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </main>

    <!-- Create / Edit Modal -->
    <div v-if="modalOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <form @submit.prevent="saveRecord" class="border rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl ${theme.cardBg}">
        <h3 class="text-lg font-extrabold">{{ editingId ? 'Edit ' + activeEntity.label : 'New ' + activeEntity.label }}</h3>
        <div class="space-y-3 max-h-[60vh] overflow-y-auto">
          <div v-for="f in activeEntity.fields" :key="f.name">
            <label class="text-[11px] font-bold block mb-1 opacity-75">{{ f.label }}</label>
            <input v-model="formData[f.name]" :type="f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text'" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
          </div>
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" @click="modalOpen = false" class="px-4 py-2 text-xs font-semibold opacity-75">Cancel</button>
          <button type="submit" class="px-5 py-2 rounded-xl text-xs font-bold ${theme.accentClass}">Save</button>
        </div>
      </form>
    </div>

    <!-- Auth Modal (Sign In + Create Account + Quick Demo Fill) -->
    <div v-if="authOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <form @submit.prevent="submitAuth" class="border rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl ${theme.cardBg}">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-extrabold">{{ authMode === 'login' ? 'Sign In' : 'Create Account' }}</h3>
          <button type="button" @click="authOpen = false" class="text-xs opacity-60 hover:opacity-100">✕</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl ${theme.isLight ? 'bg-slate-100' : 'bg-slate-950'} text-xs font-bold">
          <button type="button" @click="authMode = 'login'" :class="['py-1.5 rounded-lg transition', authMode === 'login' ? '${theme.accentClass}' : 'opacity-70']">Sign In</button>
          <button type="button" @click="authMode = 'register'" :class="['py-1.5 rounded-lg transition', authMode === 'register' ? '${theme.accentClass}' : 'opacity-70']">Create Account</button>
        </div>
        <input v-if="authMode === 'register'" v-model="authForm.name" placeholder="Full Name" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <input v-model="authForm.email" type="email" placeholder="Email Address" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <input v-model="authForm.password" type="password" placeholder="Password" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <button type="submit" class="w-full py-2.5 rounded-xl text-xs font-bold ${theme.accentClass}">
          {{ authMode === 'login' ? 'Sign In' : 'Create Account' }}
        </button>
        <div class="pt-2 border-t ${theme.isLight ? 'border-slate-200' : 'border-slate-800'} flex gap-2 text-[11px]">
          <button type="button" @click="fillDemoCreds('user')" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo User</button>
          <button type="button" @click="fillDemoCreds('admin')" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo Admin</button>
        </div>
      </form>
    </div>

    <div v-if="toast" :class="['fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50', toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white']">
      {{ toast.message }}
    </div>
  </div>
</template>
`;

  return [
    { path: 'client/package.json', name: 'package.json', category: 'frontend', language: 'json', content: pkgJson },
    { path: 'client/vite.config.js', name: 'vite.config.js', category: 'frontend', language: 'javascript', content: viteCfg },
    { path: 'client/index.html', name: 'index.html', category: 'frontend', language: 'html', content: `<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${title}</title></head>\n<body><div id="app"></div><script type="module" src="/src/main.js"></script></body>\n</html>\n` },
    { path: 'client/tailwind.config.js', name: 'tailwind.config.js', category: 'frontend', language: 'javascript', content: `export default { content: ['./index.html', './src/**/*.{vue,js}'], theme: { extend: {} }, plugins: [] };\n` },
    { path: 'client/postcss.config.js', name: 'postcss.config.js', category: 'frontend', language: 'javascript', content: `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };\n` },
    { path: 'client/src/index.css', name: 'index.css', category: 'frontend', language: 'css', content: `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n` },
    { path: 'client/src/main.js', name: 'main.js', category: 'frontend', language: 'javascript', content: `import { createApp } from 'vue';\nimport './index.css';\nimport App from './App.vue';\ncreateApp(App).mount('#app');\n` },
    { path: 'client/src/services/api.js', name: 'api.js', category: 'frontend', language: 'javascript', content: buildSharedApiJs() },
    { path: 'client/src/App.vue', name: 'App.vue', category: 'frontend', language: 'vue', content: appVue },
  ];
}

function buildVanillaHtmlClientFiles(blueprint, backendPort) {
  const title = blueprint.title || 'CodeMind Web App';
  const slug = slugify(title);
  const overview = blueprint.requirementsAnalysis?.overview || `Vanilla HTML, CSS & JavaScript full-stack portal for ${title}.`;
  const theme = resolveUiTheme(title, blueprint.prompt || '', blueprint.visualDesign || null);
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';
  const demoUserEmail = blueprint?.seedStore?.users?.[1]?.email || 'user@app.com';
  const visionKpis = blueprint?.visualDesign?.layoutStructure?.kpiCards || [];

  const pkgJson = JSON.stringify({
    name: `${slug}-html-client`,
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: { dev: 'vite', build: 'vite build' },
    devDependencies: { vite: '^5.4.8' },
  }, null, 2);

  const viteCfg = `import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:${backendPort}',
        changeOrigin: true
      }
    }
  }
});
`;

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="/src/styles.css" />
</head>
<body class="${theme.pageBg} min-h-screen flex ${theme.layout === 'sidebar' ? 'flex-col md:flex-row' : 'flex-col'} font-sans">
  ${theme.layout === 'sidebar' ? `
  <aside class="w-full md:w-64 shrink-0 bg-[#0F172A] text-white border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between p-4">
    <div class="space-y-5">
      <div class="flex items-center space-x-2.5 cursor-pointer" id="brandBtn">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${theme.hero} flex items-center justify-center text-white font-black text-sm">JS</div>
        <div>
          <div class="font-black text-sm leading-tight">${title.split('-')[0].trim()}</div>
          <div class="text-[10px] text-amber-400 font-bold">HTML + JS Studio</div>
        </div>
      </div>
      <nav id="navTabs" class="flex md:flex-col gap-1.5 overflow-x-auto"></nav>
    </div>
    <div id="authControls" class="pt-4 mt-4 border-t border-slate-800 flex flex-col gap-2"></div>
  </aside>` : `
  <header class="border-b ${theme.isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
      <div class="flex items-center space-x-2.5 cursor-pointer" id="brandBtn">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${theme.hero} flex items-center justify-center text-white font-black text-sm">JS</div>
        <span class="font-black text-base">${title.split('-')[0].trim()}</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500">HTML + JS</span>
      </div>
      <nav id="navTabs" class="flex items-center space-x-1.5 overflow-x-auto"></nav>
      <div id="authControls" class="flex items-center space-x-2 shrink-0"></div>
    </div>
  </header>`}

  <main id="appRoot" class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6"></main>

  <div id="recordModal" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
    <form id="recordForm" class="border rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl ${theme.cardBg}">
      <h3 id="modalTitle" class="text-lg font-extrabold">New Record</h3>
      <div id="modalFields" class="space-y-3 max-h-[60vh] overflow-y-auto"></div>
      <div class="flex justify-end space-x-2 pt-2">
        <button type="button" id="closeModalBtn" class="px-4 py-2 text-xs font-semibold opacity-75">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-xl text-xs font-bold ${theme.accentClass}">Save</button>
      </div>
    </form>
  </div>

  <!-- Sign In & Create Account Modal -->
  <div id="authModal" class="hidden fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
    <form id="authForm" class="border rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl ${theme.cardBg}">
      <div class="flex items-center justify-between">
        <h3 id="authModalHeading" class="text-lg font-extrabold">Sign In</h3>
        <button type="button" id="closeAuthBtn" class="text-xs opacity-60 hover:opacity-100">✕</button>
      </div>
      <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl ${theme.isLight ? 'bg-slate-100' : 'bg-slate-950'} text-xs font-bold">
        <button type="button" id="authTabLogin" class="py-1.5 rounded-lg ${theme.accentClass}">Sign In</button>
        <button type="button" id="authTabRegister" class="py-1.5 rounded-lg opacity-70">Create Account</button>
      </div>
      <div id="authNameWrap" class="hidden space-y-1">
        <label class="text-[11px] font-bold block opacity-75">Full Name</label>
        <input id="authNameInput" type="text" placeholder="Enter your full name" class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
      </div>
      <div class="space-y-1">
        <label class="text-[11px] font-bold block opacity-75">Email Address</label>
        <input id="authEmailInput" type="email" required placeholder="you@example.com" class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
      </div>
      <div class="space-y-1">
        <label class="text-[11px] font-bold block opacity-75">Password</label>
        <input id="authPasswordInput" type="password" required placeholder="••••••••" class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
      </div>
      <button type="submit" id="authSubmitBtn" class="w-full py-2.5 rounded-xl text-xs font-bold ${theme.accentClass}">Sign In</button>
      <div class="pt-2 border-t ${theme.isLight ? 'border-slate-200' : 'border-slate-800'} flex gap-2 text-[11px]">
        <button type="button" id="fillDemoUserBtn" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo User</button>
        <button type="button" id="fillDemoAdminBtn" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo Admin</button>
      </div>
    </form>
  </div>

  <div id="toastBox" class="hidden fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50"></div>

  <script type="module" src="/src/app.js"></script>
</body>
</html>
`;

  const appJs = `import { api } from './api.js';

const APP_TITLE = ${JSON.stringify(title)};
const APP_OVERVIEW = ${JSON.stringify(overview)};
const DEMO_ADMIN_EMAIL = ${JSON.stringify(demoEmail)};
const DEMO_USER_EMAIL = ${JSON.stringify(demoUserEmail)};
const ENTITIES = ${JSON.stringify(entities)};
const THEME = ${JSON.stringify(theme)};
const VISION_KPIS = ${JSON.stringify(visionKpis)};

let activeTab = 'overview';
let editingId = null;
let currentUser = null;
let authMode = 'login';
let searchQuery = '';

function showToast(type, msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.className = 'fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50 ' + (type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white');
  box.classList.remove('hidden');
  setTimeout(() => box.classList.add('hidden'), 3200);
}

function restoreAuth() {
  try {
    const saved = localStorage.getItem('user');
    const tok = localStorage.getItem('token');
    if (saved && tok) currentUser = JSON.parse(saved);
  } catch {}
}

function setAuthMode(mode) {
  authMode = mode;
  document.getElementById('authModalHeading').textContent = mode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('authSubmitBtn').textContent = mode === 'login' ? 'Sign In' : 'Create Account';
  const nameWrap = document.getElementById('authNameWrap');
  const nameInput = document.getElementById('authNameInput');
  if (mode === 'register') {
    nameWrap.classList.remove('hidden');
    nameInput.required = true;
  } else {
    nameWrap.classList.add('hidden');
    nameInput.required = false;
  }
  document.getElementById('authTabLogin').className = 'py-1.5 rounded-lg ' + (mode === 'login' ? THEME.accentClass : 'opacity-70');
  document.getElementById('authTabRegister').className = 'py-1.5 rounded-lg ' + (mode === 'register' ? THEME.accentClass : 'opacity-70');
}

function openAuthModal(mode = 'login') {
  setAuthMode(mode);
  document.getElementById('authModal').classList.remove('hidden');
}

function renderNav() {
  const nav = document.getElementById('navTabs');
  const tabs = [{ key: 'overview', label: 'Overview' }, ...ENTITIES.map((e) => ({ key: e.key, label: e.label + 's' }))];
  const isSidebar = THEME.layout === 'sidebar';
  nav.innerHTML = tabs.map((t) => {
    const cls = activeTab === t.key ? THEME.accentClass : (isSidebar ? 'text-slate-300 hover:bg-slate-800' : 'opacity-70 hover:opacity-100');
    return \`<button data-tab="\${t.key}" class="\${isSidebar ? 'px-3.5 py-2.5 text-left w-full' : 'px-3.5 py-1.5'} rounded-xl text-xs font-bold transition whitespace-nowrap \${cls}">\${t.label}</button>\`;
  }).join('');
  nav.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderPage(); });
  });

  const authBox = document.getElementById('authControls');
  if (currentUser) {
    authBox.innerHTML = isSidebar
      ? \`<div class="text-xs font-bold text-white truncate">\${currentUser.name}</div><div class="text-[10px] uppercase text-slate-400">\${currentUser.role || 'member'}</div><button id="logoutBtn" class="w-full py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:text-white">Sign Out</button>\`
      : \`<span class="hidden sm:inline text-xs font-semibold opacity-75">Hi, \${currentUser.name}</span><button id="logoutBtn" class="px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold">Sign Out</button>\`;
    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      currentUser = null;
      renderNav();
    });
  } else {
    authBox.innerHTML = isSidebar
      ? \`<button id="openLoginBtn" class="w-full py-2 rounded-xl text-xs font-bold \${THEME.accentClass}">Sign In</button><button id="openRegBtn" class="w-full py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-800">Create Account</button>\`
      : \`<button id="openLoginBtn" class="px-3 py-1.5 rounded-xl border \${THEME.isLight ? 'border-slate-300' : 'border-slate-700'} text-xs font-bold">Sign In</button><button id="openRegBtn" class="px-3.5 py-1.5 rounded-xl text-xs font-bold \${THEME.accentClass}">Create Account</button>\`;
    document.getElementById('openLoginBtn').addEventListener('click', () => openAuthModal('login'));
    document.getElementById('openRegBtn').addEventListener('click', () => openAuthModal('register'));
  }
}

function openRecordModal(entity, item = null) {
  if (!localStorage.getItem('token')) {
    showToast('error', 'Please sign in or create an account first');
    openAuthModal('login');
    return;
  }
  editingId = item ? (item._id || item.id) : null;
  document.getElementById('modalTitle').textContent = editingId ? \`Edit \${entity.label}\` : \`New \${entity.label}\`;
  const fieldsBox = document.getElementById('modalFields');
  fieldsBox.innerHTML = entity.fields.map((f) => {
    const val = item ? (item[f.name] ?? '') : '';
    const typ = f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text';
    return \`<div><label class="text-[11px] font-bold block mb-1 opacity-75">\${f.label}</label><input name="\${f.name}" type="\${typ}" value="\${String(val).replace(/"/g, '&quot;')}" required class="w-full border rounded-xl px-3.5 py-2 text-xs \${THEME.inputBg}" /></div>\`;
  }).join('');
  document.getElementById('recordModal').classList.remove('hidden');
}

async function fetchCollectionWithSeedFallback(ent, q = '') {
  try {
    const rows = await api.list(ent.key, q);
    if (Array.isArray(rows) && rows.length > 0) return rows;
    if (Array.isArray(rows) && (ent.seedRows || []).length === 0) return rows;
  } catch {}
  const fallback = ent.seedRows || [];
  if (!q) return fallback;
  const low = q.toLowerCase();
  return fallback.filter((r) => JSON.stringify(r).toLowerCase().includes(low));
}

async function renderPage() {
  renderNav();
  const root = document.getElementById('appRoot');
  if (activeTab === 'overview') {
    const counts = {};
    const firstRows = {};
    for (const ent of ENTITIES) {
      const list = await fetchCollectionWithSeedFallback(ent);
      counts[ent.key] = list.length;
      firstRows[ent.key] = list;
    }

    if (THEME.layout === 'sidebar') {
      const primary = ENTITIES[0];
      const previewList = (firstRows[primary.key] || []).slice(0, 4);
      root.innerHTML = \`
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black tracking-tight">\${APP_TITLE}</h1>
            <p class="text-xs opacity-70 mt-1 max-w-2xl">\${APP_OVERVIEW}</p>
          </div>
          <button id="exploreFirstBtn" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow \${THEME.accentClass} shrink-0 self-start sm:self-auto">+ Manage \${primary.label}s</button>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          \${ENTITIES.slice(0, 4).map((e, i) => \`
            <div data-go="\${e.key}" class="cursor-pointer p-5 rounded-2xl border \${THEME.cardBg} shadow-sm">
              <div class="text-xs opacity-70 font-semibold">\${VISION_KPIS[i]?.title || ('Total ' + e.label + 's')}</div>
              <div class="text-3xl font-black mt-1">\${counts[e.key] ?? 0}</div>
              <div class="text-[11px] text-emerald-500 font-semibold mt-1">\${VISION_KPIS[i]?.change || 'Active records'}</div>
            </div>\`).join('')}
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-8 border rounded-2xl p-5 \${THEME.cardBg} space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-extrabold">\${primary.label} Directory</h2>
              <button data-go="\${primary.key}" class="text-xs font-bold text-indigo-500">View All →</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              \${previewList.map((item) => \`
                <div class="p-4 rounded-xl border \${THEME.isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'} space-y-1.5">
                  <div class="font-bold text-sm truncate">\${item[primary.fields[0].name] || 'Record'}</div>
                  \${primary.fields.slice(1, 3).map((f) => \`<div class="flex justify-between text-xs opacity-75"><span>\${f.label}:</span><span class="font-semibold">\${item[f.name] ?? '—'}</span></div>\`).join('')}
                </div>\`).join('')}
            </div>
          </div>
          <div class="lg:col-span-4 border rounded-2xl p-5 \${THEME.cardBg} space-y-3">
            <h2 class="text-sm font-extrabold">Modules Overview</h2>
            \${ENTITIES.map((e) => \`
              <div data-go="\${e.key}" class="cursor-pointer p-3 rounded-xl border \${THEME.isLight ? 'border-slate-200 hover:bg-slate-50' : 'border-slate-800 hover:bg-slate-950'} flex items-center justify-between">
                <div><div class="text-xs font-bold">\${e.label}s</div><div class="text-[11px] opacity-65">\${e.description}</div></div>
                <span class="text-xs font-black px-2.5 py-1 rounded-lg \${THEME.accentClass}">\${counts[e.key] ?? 0}</span>
              </div>\`).join('')}
          </div>
        </div>
      \`;
    } else {
      root.innerHTML = \`
        <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br \${THEME.hero} text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 border border-white/15">VANILLA HTML + CSS + JAVASCRIPT</span>
            <h1 class="text-2xl sm:text-4xl font-black">\${APP_TITLE}</h1>
            <p class="text-xs sm:text-sm text-white/85">\${APP_OVERVIEW}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="exploreFirstBtn" class="px-5 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs shadow-lg">Explore \${ENTITIES[0].label}s →</button>
            \${currentUser ? '' : '<button id="heroCreateAccBtn" class="px-5 py-3 rounded-2xl bg-black/35 border border-white/25 text-white font-extrabold text-xs">Create Account</button>'}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          \${ENTITIES.map((e) => \`<div data-go="\${e.key}" class="cursor-pointer p-5 rounded-2xl border \${THEME.cardBg} shadow-sm flex items-center justify-between"><div><div class="text-xs opacity-70 font-semibold">Total \${e.label}s</div><div class="text-3xl font-black mt-1">\${counts[e.key] ?? 0}</div><div class="text-[11px] opacity-60 mt-1">\${e.description}</div></div><span class="text-xs font-bold px-3 py-1 rounded-xl \${THEME.accentClass}">Open</span></div>\`).join('')}
        </div>
      \`;
      const heroAcc = document.getElementById('heroCreateAccBtn');
      if (heroAcc) heroAcc.addEventListener('click', () => openAuthModal('register'));
    }

    const expBtn = document.getElementById('exploreFirstBtn');
    if (expBtn) expBtn.addEventListener('click', () => { activeTab = ENTITIES[0].key; renderPage(); });
    root.querySelectorAll('[data-go]').forEach((card) => card.addEventListener('click', () => { activeTab = card.dataset.go; renderPage(); }));
    return;
  }

  const ent = ENTITIES.find((e) => e.key === activeTab) || ENTITIES[0];
  const rows = await fetchCollectionWithSeedFallback(ent, searchQuery);

  root.innerHTML = \`
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
      <div><h2 class="text-2xl font-black">\${ent.label} Management</h2><p class="text-xs opacity-70 mt-1">\${ent.description}</p></div>
      <button id="addRecordBtn" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow \${THEME.accentClass} self-start sm:self-auto">+ Add \${ent.label}</button>
    </div>
    <div class="flex items-center justify-between gap-3">
      <input id="entitySearchInput" type="text" value="\${searchQuery.replace(/"/g, '&quot;')}" placeholder="Search \${ent.label.toLowerCase()}s..." class="max-w-md w-full border rounded-xl px-4 py-2 text-xs \${THEME.inputBg}" />
      <span class="text-xs opacity-60 font-mono">\${rows.length} record(s)</span>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      \${rows.map((item) => \`
        <div class="p-5 border rounded-2xl \${THEME.cardBg} space-y-3">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-sm font-extrabold">\${item[ent.fields[0].name] || 'Untitled'}</h3>
            <div class="flex space-x-2 text-xs">
              <button data-edit="\${item._id || item.id}" class="font-bold opacity-75 hover:opacity-100">Edit</button>
              <button data-del="\${item._id || item.id}" class="font-bold text-red-400">Delete</button>
            </div>
          </div>
          <div class="space-y-1 text-xs opacity-80">
            \${ent.fields.slice(1).map((f) => \`<div class="flex justify-between"><span class="opacity-65">\${f.label}:</span><span>\${item[f.name] ?? '—'}</span></div>\`).join('')}
          </div>
        </div>
      \`).join('')}
    </div>
  \`;
  document.getElementById('entitySearchInput').addEventListener('input', (ev) => {
    searchQuery = ev.target.value;
    renderPage();
  });
  document.getElementById('addRecordBtn').addEventListener('click', () => openRecordModal(ent));
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    const found = rows.find((r) => String(r._id || r.id) === b.dataset.edit);
    if (found) openRecordModal(ent, found);
  }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!localStorage.getItem('token')) { showToast('error', 'Please sign in first'); openAuthModal('login'); return; }
    try { await api.remove(ent.key, b.dataset.del); showToast('success', 'Deleted'); renderPage(); } catch (err) { showToast('error', err.message); }
  }));
}

document.getElementById('brandBtn').addEventListener('click', () => { activeTab = 'overview'; renderPage(); });
document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('recordModal').classList.add('hidden'));
document.getElementById('closeAuthBtn').addEventListener('click', () => document.getElementById('authModal').classList.add('hidden'));
document.getElementById('authTabLogin').addEventListener('click', () => setAuthMode('login'));
document.getElementById('authTabRegister').addEventListener('click', () => setAuthMode('register'));
document.getElementById('fillDemoUserBtn').addEventListener('click', () => {
  setAuthMode('login');
  document.getElementById('authEmailInput').value = DEMO_USER_EMAIL;
  document.getElementById('authPasswordInput').value = 'password123';
});
document.getElementById('fillDemoAdminBtn').addEventListener('click', () => {
  setAuthMode('login');
  document.getElementById('authEmailInput').value = DEMO_ADMIN_EMAIL;
  document.getElementById('authPasswordInput').value = 'password123';
});
document.getElementById('authForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const name = document.getElementById('authNameInput').value.trim();
  const email = document.getElementById('authEmailInput').value.trim();
  const password = document.getElementById('authPasswordInput').value;
  try {
    const res = authMode === 'login' ? await api.login(email, password) : await api.register(name, email, password);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res));
    currentUser = res;
    document.getElementById('authModal').classList.add('hidden');
    showToast('success', (authMode === 'register' ? 'Account created! Welcome ' : 'Signed in as ') + res.name);
    renderPage();
  } catch (err) {
    showToast('error', err.message);
  }
});

document.getElementById('recordForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const ent = ENTITIES.find((e) => e.key === activeTab) || ENTITIES[0];
  const payload = Object.fromEntries(new FormData(ev.target).entries());
  try {
    if (editingId) {
      await api.update(ent.key, editingId, payload);
      showToast('success', ent.label + ' updated!');
    } else {
      await api.create(ent.key, payload);
      showToast('success', ent.label + ' created!');
    }
    document.getElementById('recordModal').classList.add('hidden');
    renderPage();
  } catch (err) {
    showToast('error', err.message);
  }
});

restoreAuth();
renderPage();
`;

  return [
    { path: 'client/package.json', name: 'package.json', category: 'frontend', language: 'json', content: pkgJson },
    { path: 'client/vite.config.js', name: 'vite.config.js', category: 'frontend', language: 'javascript', content: viteCfg },
    { path: 'client/index.html', name: 'index.html', category: 'frontend', language: 'html', content: indexHtml },
    { path: 'client/src/styles.css', name: 'styles.css', category: 'frontend', language: 'css', content: `body { transition: background-color 0.2s ease; }\n` },
    { path: 'client/src/api.js', name: 'api.js', category: 'frontend', language: 'javascript', content: buildSharedApiJs() },
    { path: 'client/src/app.js', name: 'app.js', category: 'frontend', language: 'javascript', content: appJs },
  ];
}

function buildAngularClientFiles(blueprint, backendPort) {
  const title = blueprint.title || 'CodeMind Angular App';
  const slug = slugify(title);
  const overview = blueprint.requirementsAnalysis?.overview || `Angular 18 enterprise application for ${title}.`;
  const theme = resolveUiTheme(title, blueprint.prompt || '', blueprint.visualDesign || null);
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';
  const demoUserEmail = blueprint?.seedStore?.users?.[1]?.email || 'user@app.com';

  const pkgJson = JSON.stringify({
    name: `${slug}-angular-client`,
    version: '1.0.0',
    private: true,
    scripts: {
      dev: 'ng serve --host 127.0.0.1 --port 3000 --proxy-config proxy.conf.json',
      build: 'ng build',
    },
    dependencies: {
      '@angular/animations': '^18.2.0',
      '@angular/common': '^18.2.0',
      '@angular/compiler': '^18.2.0',
      '@angular/core': '^18.2.0',
      '@angular/forms': '^18.2.0',
      '@angular/platform-browser': '^18.2.0',
      '@angular/platform-browser-dynamic': '^18.2.0',
      rxjs: '~7.8.1',
      tslib: '^2.6.3',
      'zone.js': '~0.14.10',
    },
    devDependencies: {
      '@angular-devkit/build-angular': '^18.2.0',
      '@angular/cli': '^18.2.0',
      '@angular/compiler-cli': '^18.2.0',
      typescript: '~5.5.2',
    },
  }, null, 2);

  const angularJson = JSON.stringify({
    $schema: './node_modules/@angular/cli/lib/config/schema.json',
    version: 1,
    projects: {
      app: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {
          build: {
            builder: '@angular-devkit/build-angular:application',
            options: {
              outputPath: 'dist',
              index: 'src/index.html',
              browser: 'src/main.ts',
              polyfills: ['zone.js'],
              tsConfig: 'tsconfig.app.json',
              styles: ['src/styles.css'],
            },
          },
          serve: {
            builder: '@angular-devkit/build-angular:dev-server',
            options: { buildTarget: 'app:build' },
          },
        },
      },
    },
  }, null, 2);

  const proxyConf = JSON.stringify({
    '/api': {
      target: `http://127.0.0.1:${backendPort}`,
      secure: false,
      changeOrigin: true,
    },
  }, null, 2);

  const appComponentTs = `import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface FieldSpec { name: string; label: string; type: string; }
interface EntitySpec { key: string; label: string; description: string; fields: FieldSpec[]; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: \`
    <div class="min-h-screen ${theme.pageBg} flex flex-col font-sans">
      <nav class="border-b ${theme.isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div (click)="switchTab('overview')" class="flex items-center space-x-2.5 cursor-pointer">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${theme.hero} flex items-center justify-center text-white font-black text-sm">NG</div>
            <span class="font-black text-base">{{ shortTitle }}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-400">Angular</span>
          </div>
          <div class="flex items-center space-x-1.5 overflow-x-auto">
            <button (click)="switchTab('overview')" [class]="'px-3.5 py-1.5 rounded-xl text-xs font-bold transition ' + (activeTab === 'overview' ? '${theme.accentClass}' : 'opacity-70')">Overview</button>
            <button *ngFor="let ent of entities" (click)="switchTab(ent.key)" [class]="'px-3.5 py-1.5 rounded-xl text-xs font-bold transition ' + (activeTab === ent.key ? '${theme.accentClass}' : 'opacity-70')">{{ ent.label }}s</button>
          </div>
          <div class="flex items-center space-x-2">
            <span *ngIf="user" class="hidden sm:inline text-xs opacity-75">Hi, {{ user.name }}</span>
            <button *ngIf="user" (click)="logout()" class="px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold">Sign Out</button>
            <button *ngIf="!user" (click)="openAuth('login')" class="px-3 py-1.5 rounded-xl border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} text-xs font-bold">Sign In</button>
            <button *ngIf="!user" (click)="openAuth('register')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold ${theme.accentClass}">Create Account</button>
          </div>
        </div>
      </nav>

      <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <ng-container *ngIf="activeTab === 'overview'">
          <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${theme.hero} text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-2 max-w-2xl">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 border border-white/15">ANGULAR 18 STANDALONE ARCHITECTURE</span>
              <h1 class="text-2xl sm:text-4xl font-black">{{ appTitle }}</h1>
              <p class="text-xs sm:text-sm text-white/85">{{ appOverview }}</p>
            </div>
            <button (click)="switchTab(entities[0].key)" class="px-5 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs shadow-lg self-start lg:self-auto">
              Open {{ entities[0].label }}s →
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div *ngFor="let ent of entities" (click)="switchTab(ent.key)" class="cursor-pointer p-5 rounded-2xl border ${theme.cardBg} shadow-sm flex items-center justify-between">
              <div>
                <div class="text-xs opacity-70 font-semibold">Total {{ ent.label }}s</div>
                <div class="text-3xl font-black mt-1">{{ counts[ent.key] ?? 0 }}</div>
                <div class="text-[11px] opacity-60 mt-1">{{ ent.description }}</div>
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-xl ${theme.accentClass}">Open</span>
            </div>
          </div>
        </ng-container>

        <ng-container *ngIf="activeTab !== 'overview'">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
            <div>
              <h2 class="text-2xl font-black">{{ currentEntity.label }} Management</h2>
              <p class="text-xs opacity-70 mt-1">{{ currentEntity.description }}</p>
            </div>
            <button (click)="openCreate()" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow ${theme.accentClass}">+ Add {{ currentEntity.label }}</button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div *ngFor="let item of items" class="p-5 border rounded-2xl ${theme.cardBg} space-y-3">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-sm font-extrabold">{{ item[currentEntity.fields[0].name] || 'Untitled' }}</h3>
                <div class="flex space-x-2 text-xs">
                  <button (click)="openEdit(item)" class="font-bold opacity-75">Edit</button>
                  <button (click)="removeItem(item._id || item.id)" class="font-bold text-red-400">Delete</button>
                </div>
              </div>
              <div class="space-y-1 text-xs opacity-80">
                <div *ngFor="let f of currentEntity.fields.slice(1)" class="flex justify-between">
                  <span class="opacity-65">{{ f.label }}:</span>
                  <span>{{ item[f.name] ?? '—' }}</span>
                </div>
              </div>
            </div>
          </div>
        </ng-container>
      </main>

      <div *ngIf="modalOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
        <form (ngSubmit)="saveItem()" class="border rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl ${theme.cardBg}">
          <h3 class="text-lg font-extrabold">{{ editingId ? 'Edit ' + currentEntity.label : 'New ' + currentEntity.label }}</h3>
          <div class="space-y-3 max-h-[60vh] overflow-y-auto">
            <div *ngFor="let f of currentEntity.fields">
              <label class="text-[11px] font-bold block mb-1 opacity-75">{{ f.label }}</label>
              <input [(ngModel)]="formData[f.name]" [name]="f.name" [type]="f.type === 'Number' ? 'number' : f.type === 'Date' ? 'date' : 'text'" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
            </div>
          </div>
          <div class="flex justify-end space-x-2 pt-2">
            <button type="button" (click)="modalOpen = false" class="px-4 py-2 text-xs font-semibold opacity-75">Cancel</button>
            <button type="submit" class="px-5 py-2 rounded-xl text-xs font-bold ${theme.accentClass}">Save</button>
          </div>
        </form>
      </div>

      <div *ngIf="authOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
        <form (ngSubmit)="submitAuth()" class="border rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl ${theme.cardBg}">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold">{{ authMode === 'login' ? 'Sign In' : 'Create Account' }}</h3>
            <button type="button" (click)="authOpen = false" class="text-xs opacity-60">✕</button>
          </div>
          <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl ${theme.isLight ? 'bg-slate-100' : 'bg-slate-950'} text-xs font-bold">
            <button type="button" (click)="authMode = 'login'" [class]="'py-1.5 rounded-lg ' + (authMode === 'login' ? '${theme.accentClass}' : 'opacity-70')">Sign In</button>
            <button type="button" (click)="authMode = 'register'" [class]="'py-1.5 rounded-lg ' + (authMode === 'register' ? '${theme.accentClass}' : 'opacity-70')">Create Account</button>
          </div>
          <input *ngIf="authMode === 'register'" [(ngModel)]="authForm.name" name="authName" placeholder="Full Name" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
          <input [(ngModel)]="authForm.email" name="authEmail" type="email" placeholder="Email Address" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
          <input [(ngModel)]="authForm.password" name="authPass" type="password" placeholder="Password" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
          <button type="submit" class="w-full py-2.5 rounded-xl text-xs font-bold ${theme.accentClass}">{{ authMode === 'login' ? 'Sign In' : 'Create Account' }}</button>
          <div class="pt-2 border-t ${theme.isLight ? 'border-slate-200' : 'border-slate-800'} flex gap-2 text-[11px]">
            <button type="button" (click)="fillDemo('user')" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo User</button>
            <button type="button" (click)="fillDemo('admin')" class="flex-1 py-1.5 rounded-lg border ${theme.isLight ? 'border-slate-300' : 'border-slate-700'} font-semibold">Fill Demo Admin</button>
          </div>
        </form>
      </div>

      <div *ngIf="toast" [class]="'fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50 ' + (toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white')">
        {{ toast.message }}
      </div>
    </div>
  \`
})
export class AppComponent implements OnInit {
  appTitle = ${JSON.stringify(title)};
  shortTitle = ${JSON.stringify(title.split('-')[0].trim())};
  appOverview = ${JSON.stringify(overview)};
  demoEmail = ${JSON.stringify(demoEmail)};
  demoUserEmail = ${JSON.stringify(demoUserEmail)};
  entities: any[] = ${JSON.stringify(entities)};
  activeTab = 'overview';
  user: any = null;
  authOpen = false;
  authMode: 'login' | 'register' = 'login';
  authForm = { name: '', email: '', password: '' };
  counts: Record<string, number> = {};
  items: any[] = [];
  modalOpen = false;
  editingId: string | null = null;
  formData: Record<string, any> = {};
  toast: { type: string; message: string } | null = null;

  get currentEntity(): any {
    return this.entities.find((e) => e.key === this.activeTab) || this.entities[0];
  }

  async ngOnInit() {
    this.restoreAuth();
    this.entities.forEach((e) => (this.counts[e.key] = (e.seedRows || []).length));
    await this.loadCounts();
  }

  restoreAuth() {
    try {
      if (localStorage.getItem('token') && localStorage.getItem('user')) {
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
      }
    } catch {}
  }

  openAuth(mode: 'login' | 'register' = 'login') {
    this.authMode = mode;
    this.authForm = { name: '', email: '', password: '' };
    this.authOpen = true;
  }

  fillDemo(role: 'user' | 'admin') {
    this.authMode = 'login';
    this.authForm.email = role === 'admin' ? this.demoEmail : this.demoUserEmail;
    this.authForm.password = 'password123';
  }

  async submitAuth() {
    try {
      const endpoint = this.authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await this.request(endpoint, { method: 'POST', body: JSON.stringify(this.authForm) });
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res));
      this.user = res;
      this.authOpen = false;
      this.notify('success', (this.authMode === 'register' ? 'Account created! Welcome ' : 'Signed in as ') + res.name);
    } catch (e: any) {
      this.notify('error', e.message);
    }
  }

  private headers() {
    const token = localStorage.getItem('token');
    return { 'Content-Type': 'application/json', ...(token ? { Authorization: \`Bearer \${token}\` } : {}) };
  }

  private async request(url: string, opts: RequestInit = {}) {
    const res = await fetch(url, { ...opts, headers: { ...this.headers(), ...(opts.headers || {}) } });
    const text = await res.text();
    let data: any = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
    if (!res.ok) throw new Error(data?.message || data?.detail || \`Request failed (HTTP \${res.status})\`);
    return data;
  }

  notify(type: string, message: string) {
    this.toast = { type, message };
    setTimeout(() => (this.toast = null), 3200);
  }

  async demoLogin(silent = false) {
    if (!localStorage.getItem('token')) {
      try {
        const res = await this.request('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: this.demoEmail, password: 'password123' }),
        });
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res));
        this.user = res;
      } catch (e: any) {
        if (!silent) this.notify('error', e.message);
      }
    } else {
      try { this.user = JSON.parse(localStorage.getItem('user') || 'null'); } catch {}
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user = null;
  }

  async switchTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'overview') await this.loadCounts();
    else await this.loadItems();
  }

  async loadCounts() {
    for (const ent of this.entities) {
      try {
        const list = await this.request('/api/' + ent.key);
        if (Array.isArray(list)) this.counts[ent.key] = list.length;
      } catch {
        this.counts[ent.key] = this.counts[ent.key] ?? (ent.seedRows || []).length;
      }
    }
  }

  async loadItems() {
    try {
      const res = await this.request('/api/' + this.currentEntity.key);
      this.items = Array.isArray(res) && res.length ? res : (this.currentEntity.seedRows || []);
    } catch {
      this.items = this.currentEntity.seedRows || [];
    }
  }

  openCreate() {
    if (!localStorage.getItem('token')) {
      this.notify('error', 'Please sign in or create an account first');
      this.openAuth('login');
      return;
    }
    this.editingId = null;
    this.formData = {};
    this.currentEntity.fields.forEach((f: any) => (this.formData[f.name] = ''));
    this.modalOpen = true;
  }

  openEdit(item: any) {
    if (!localStorage.getItem('token')) {
      this.notify('error', 'Please sign in first');
      this.openAuth('login');
      return;
    }
    this.editingId = item._id || item.id;
    this.formData = {};
    this.currentEntity.fields.forEach((f: any) => (this.formData[f.name] = item[f.name] ?? ''));
    this.modalOpen = true;
  }

  async saveItem() {
    try {
      if (this.editingId) {
        await this.request(\`/api/\${this.currentEntity.key}/\${this.editingId}\`, { method: 'PUT', body: JSON.stringify(this.formData) });
        this.notify('success', this.currentEntity.label + ' updated!');
      } else {
        await this.request(\`/api/\${this.currentEntity.key}\`, { method: 'POST', body: JSON.stringify(this.formData) });
        this.notify('success', this.currentEntity.label + ' created!');
      }
      this.modalOpen = false;
      await this.loadItems();
    } catch (e: any) { this.notify('error', e.message); }
  }

  async removeItem(id: string) {
    try {
      await this.request(\`/api/\${this.currentEntity.key}/\${id}\`, { method: 'DELETE' });
      this.notify('success', 'Deleted');
      await this.loadItems();
    } catch (e: any) { this.notify('error', e.message); }
  }
}
`;

  return [
    { path: 'client/package.json', name: 'package.json', category: 'frontend', language: 'json', content: pkgJson },
    { path: 'client/angular.json', name: 'angular.json', category: 'frontend', language: 'json', content: angularJson },
    { path: 'client/proxy.conf.json', name: 'proxy.conf.json', category: 'frontend', language: 'json', content: proxyConf },
    { path: 'client/tsconfig.json', name: 'tsconfig.json', category: 'frontend', language: 'json', content: JSON.stringify({ compileOnSave: false, compilerOptions: { outDir: './dist/out-tsc', strict: false, target: 'ES2022', module: 'ES2022', moduleResolution: 'bundler', experimentalDecorators: true, useDefineForClassFields: false } }, null, 2) },
    { path: 'client/tsconfig.app.json', name: 'tsconfig.app.json', category: 'frontend', language: 'json', content: JSON.stringify({ extends: './tsconfig.json', compilerOptions: { outDir: './out-tsc/app', types: [] }, files: ['src/main.ts'], include: ['src/**/*.d.ts'] }, null, 2) },
    { path: 'client/src/index.html', name: 'index.html', category: 'frontend', language: 'html', content: `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"/><title>${title}</title><meta name="viewport" content="width=device-width,initial-scale=1"/><script src="https://cdn.tailwindcss.com"></script></head>\n<body><app-root></app-root></body>\n</html>\n` },
    { path: 'client/src/styles.css', name: 'styles.css', category: 'frontend', language: 'css', content: `body { margin: 0; font-family: system-ui, -apple-system, sans-serif; }\n` },
    { path: 'client/src/main.ts', name: 'main.ts', category: 'frontend', language: 'typescript', content: `import { bootstrapApplication } from '@angular/platform-browser';\nimport { AppComponent } from './app/app.component';\nbootstrapApplication(AppComponent).catch((err) => console.error(err));\n` },
    { path: 'client/src/app/app.component.ts', name: 'app.component.ts', category: 'frontend', language: 'typescript', content: appComponentTs },
  ];
}

function buildJavaSpringFiles(blueprint) {
  const title = blueprint.title || 'CodeMind Spring Boot API';
  const seedStore = blueprint.seedStore || {
    domainType: 'generic',
    users: [{ _id: 'usr-admin-001', name: 'Alex Johnson (Admin)', email: 'admin@app.com', role: 'admin' }],
    collections: {},
  };

  const pomXml = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.4</version>
        <relativePath/>
    </parent>
    <groupId>com.codemind</groupId>
    <artifactId>generated-app</artifactId>
    <version>1.0.0</version>
    <name>${title}</name>
    <properties>
        <java.version>17</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
`;

  const appProps = `server.port=8081\nspring.application.name=${slugify(title)}\n`;

  const applicationJava = `package com.codemind.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
`;

  const seedJsonLiteral = JSON.stringify(seedStore);
  const apiControllerJava = `package com.codemind.app;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApiController {

    private static final String SEED_JSON = ${JSON.stringify(seedJsonLiteral)};
    private final ObjectMapper mapper = new ObjectMapper();
    private final List<Map<String, Object>> users = new CopyOnWriteArrayList<>();
    private final Map<String, List<Map<String, Object>>> collections = new ConcurrentHashMap<>();

    @PostConstruct
    public void initSeed() throws Exception {
        Map<String, Object> root = mapper.readValue(SEED_JSON, new TypeReference<>() {});
        List<Map<String, Object>> seedUsers = (List<Map<String, Object>>) root.getOrDefault("users", List.of());
        for (Map<String, Object> u : seedUsers) {
            Map<String, Object> copy = new LinkedHashMap<>(u);
            copy.put("password", "password123");
            users.add(copy);
        }
        Map<String, List<Map<String, Object>>> seedCols = (Map<String, List<Map<String, Object>>>) root.getOrDefault("collections", Map.of());
        for (Map.Entry<String, List<Map<String, Object>>> e : seedCols.entrySet()) {
            List<Map<String, Object>> list = new CopyOnWriteArrayList<>();
            for (Map<String, Object> row : e.getValue()) {
                list.add(new LinkedHashMap<>(row));
            }
            collections.put(e.getKey(), list);
        }
    }

    private String makeToken(String userId) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(("cm:" + userId).getBytes(StandardCharsets.UTF_8));
    }

    private Map<String, Object> decodeUser(String auth) {
        if (auth == null || !auth.startsWith("Bearer ")) return null;
        try {
            String raw = new String(Base64.getUrlDecoder().decode(auth.substring(7).trim()), StandardCharsets.UTF_8);
            if (!raw.startsWith("cm:")) return null;
            String uid = raw.substring(3);
            return users.stream().filter(u -> uid.equals(String.valueOf(u.get("_id")))).findFirst().orElse(null);
        } catch (Exception ex) {
            return null;
        }
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "online", "app", ${JSON.stringify(title)}, "backend", "Java Spring Boot");
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String password = String.valueOf(body.getOrDefault("password", ""));
        if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "All fields are required"));
        }
        if (users.stream().anyMatch(u -> email.equals(String.valueOf(u.get("email")).toLowerCase()))) {
            return ResponseEntity.badRequest().body(Map.of("message", "User already exists"));
        }
        Map<String, Object> u = new LinkedHashMap<>();
        u.put("_id", "usr-" + UUID.randomUUID().toString().substring(0, 8));
        u.put("name", name);
        u.put("email", email);
        u.put("password", password);
        u.put("role", "admin".equals(body.get("role")) ? "admin" : "user");
        users.add(u);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "_id", u.get("_id"), "name", u.get("name"), "email", u.get("email"), "role", u.get("role"), "token", makeToken(String.valueOf(u.get("_id")))
        ));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body) {
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String password = String.valueOf(body.getOrDefault("password", ""));
        Optional<Map<String, Object>> found = users.stream()
                .filter(u -> email.equals(String.valueOf(u.get("email")).toLowerCase()) && password.equals(String.valueOf(u.get("password"))))
                .findFirst();
        if (found.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid email or password"));
        }
        Map<String, Object> u = found.get();
        return ResponseEntity.ok(Map.of(
                "_id", u.get("_id"), "name", u.get("name"), "email", u.get("email"), "role", u.get("role"), "token", makeToken(String.valueOf(u.get("_id")))
        ));
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String auth) {
        Map<String, Object> u = decodeUser(auth);
        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authorized"));
        Map<String, Object> safe = new LinkedHashMap<>(u);
        safe.remove("password");
        return ResponseEntity.ok(safe);
    }

    @GetMapping("/{collection}")
    public List<Map<String, Object>> list(@PathVariable String collection, @RequestParam(required = false) String search, @RequestParam(required = false) String keyword) {
        if ("users".equals(collection)) {
            return users.stream().map(u -> {
                Map<String, Object> safe = new LinkedHashMap<>(u);
                safe.remove("password");
                return safe;
            }).toList();
        }
        List<Map<String, Object>> rows = collections.getOrDefault(collection, List.of());
        String q = (search != null && !search.isBlank()) ? search.toLowerCase() : (keyword != null && !keyword.isBlank()) ? keyword.toLowerCase() : "";
        if (q.isEmpty()) return rows;
        return rows.stream().filter(r -> r.values().stream().anyMatch(v -> v != null && String.valueOf(v).toLowerCase().contains(q))).toList();
    }

    @GetMapping("/{collection}/{id}")
    public ResponseEntity<?> getOne(@PathVariable String collection, @PathVariable String id) {
        List<Map<String, Object>> rows = collections.getOrDefault(collection, List.of());
        Optional<Map<String, Object>> item = rows.stream().filter(r -> id.equals(String.valueOf(r.get("_id")))).findFirst();
        if (item.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Record not found"));
        if ("restaurants".equals(collection)) {
            List<Map<String, Object>> menu = collections.getOrDefault("menuitems", List.of()).stream().filter(m -> id.equals(String.valueOf(m.get("restaurant")))).toList();
            return ResponseEntity.ok(Map.of("restaurant", item.get(), "menu", menu));
        }
        if ("teams".equals(collection)) {
            List<Map<String, Object>> players = collections.getOrDefault("players", List.of()).stream().filter(p -> id.equals(String.valueOf(p.get("team")))).toList();
            return ResponseEntity.ok(Map.of("team", item.get(), "players", players));
        }
        return ResponseEntity.ok(item.get());
    }

    @PostMapping("/{collection}")
    public ResponseEntity<?> create(@PathVariable String collection, @RequestBody Map<String, Object> body, @RequestHeader(value = "Authorization", required = false) String auth) {
        Map<String, Object> u = decodeUser(auth);
        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authorized, please sign in first"));
        Map<String, Object> rec = new LinkedHashMap<>(body);
        rec.put("_id", collection.substring(0, Math.min(3, collection.length())) + "-" + UUID.randomUUID().toString().substring(0, 8));
        rec.put("createdAt", Instant.now().toString());
        rec.put("updatedAt", Instant.now().toString());
        collections.computeIfAbsent(collection, k -> new CopyOnWriteArrayList<>()).add(0, rec);
        return ResponseEntity.status(HttpStatus.CREATED).body(rec);
    }

    @PutMapping("/{collection}/{id}")
    public ResponseEntity<?> update(@PathVariable String collection, @PathVariable String id, @RequestBody Map<String, Object> body, @RequestHeader(value = "Authorization", required = false) String auth) {
        if (decodeUser(auth) == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authorized"));
        List<Map<String, Object>> rows = collections.getOrDefault(collection, List.of());
        for (int i = 0; i < rows.size(); i++) {
            if (id.equals(String.valueOf(rows.get(i).get("_id")))) {
                Map<String, Object> updated = new LinkedHashMap<>(rows.get(i));
                body.forEach((k, v) -> { if (!"_id".equals(k)) updated.put(k, v); });
                updated.put("updatedAt", Instant.now().toString());
                rows.set(i, updated);
                return ResponseEntity.ok(updated);
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Record not found"));
    }

    @DeleteMapping("/{collection}/{id}")
    public ResponseEntity<?> remove(@PathVariable String collection, @PathVariable String id, @RequestHeader(value = "Authorization", required = false) String auth) {
        if (decodeUser(auth) == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authorized"));
        List<Map<String, Object>> rows = collections.getOrDefault(collection, List.of());
        boolean removed = rows.removeIf(r -> id.equals(String.valueOf(r.get("_id"))));
        if (!removed) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Record not found"));
        return ResponseEntity.ok(Map.of("message", "Removed successfully"));
    }
}
`;

  return [
    { path: 'backend/pom.xml', name: 'pom.xml', category: 'backend', language: 'xml', content: pomXml },
    { path: 'backend/src/main/resources/application.properties', name: 'application.properties', category: 'backend', language: 'plaintext', content: appProps },
    { path: 'backend/src/main/java/com/codemind/app/Application.java', name: 'Application.java', category: 'backend', language: 'java', content: applicationJava },
    { path: 'backend/src/main/java/com/codemind/app/ApiController.java', name: 'ApiController.java', category: 'backend', language: 'java', content: apiControllerJava },
  ];
}

export function resolveDbMode(dbChoice = '') {
  const low = String(dbChoice || '').toLowerCase();
  if (low.includes('mysql')) return 'mysql';
  if (low.includes('postgres')) return 'postgresql';
  if (low.includes('sqlite')) return 'sqlite';
  return 'mongodb';
}

function buildSqlSchemaFile(blueprint, dbMode, slug) {
  const dbName = slug.replace(/-/g, '_') + '_db';
  const cols = blueprint?.schemaDesign?.collections || [];
  const lines = [`-- CodeMind AI Auto-Generated ${dbMode.toUpperCase()} Schema for ${dbName}`];
  if (dbMode === 'mysql') {
    lines.push(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    lines.push(`USE \`${dbName}\`;`);
  }
  lines.push('');
  if (dbMode === 'postgresql') {
    lines.push('CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id));');
  } else if (dbMode === 'mysql') {
    lines.push('CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc LONGTEXT NOT NULL, PRIMARY KEY (col, id));');
  } else {
    lines.push('CREATE TABLE IF NOT EXISTS records (col TEXT NOT NULL, id TEXT NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id));');
  }
  lines.push('');
  for (const col of cols) {
    const tname = String(col.name || 'items').toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const colDefs = ['  id VARCHAR(120) PRIMARY KEY'];
    for (const f of col.fields || []) {
      const fname = String(f.name || '').replace(/[^a-zA-Z0-9_]/g, '_');
      if (!fname || fname === '_id' || fname === 'id') continue;
      const ft = String(f.type || 'String').toLowerCase();
      const sqlType = ft.includes('number') ? 'DECIMAL(12,2)' : ft.includes('bool') ? 'BOOLEAN' : ft.includes('date') ? 'DATETIME' : 'VARCHAR(255)';
      colDefs.push(`  ${fname} ${sqlType}`);
    }
    colDefs.push('  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
    lines.push(`CREATE TABLE IF NOT EXISTS ${tname} (\n${colDefs.join(',\n')}\n);\n`);
  }
  return lines.join('\n');
}

function applySqlDatabaseTarget(blueprint, dbChoice = 'MongoDB') {
  const dbMode = resolveDbMode(dbChoice);
  if (dbMode === 'mongodb' || !blueprint || !Array.isArray(blueprint.files)) {
    return blueprint;
  }

  const slug = slugify(blueprint.title || 'codemind-app');
  const sqlDbName = slug.replace(/-/g, '_') + '_db';
  let files = [...blueprint.files];

  const upsertFile = (pathStr, category, language, content) => {
    const idx = files.findIndex((f) => f.path === pathStr);
    const entry = { path: pathStr, name: pathStr.split('/').pop(), category, language, content };
    if (idx !== -1) files[idx] = entry;
    else files.push(entry);
  };

  // 1. Add relational schema SQL file
  upsertFile('database/schema.sql', 'database', 'sql', buildSqlSchemaFile(blueprint, dbMode, slug));

  // 2. Update schemaDesign & architecture metadata
  if (blueprint.schemaDesign) {
    blueprint.schemaDesign = {
      ...blueprint.schemaDesign,
      type: `Relational SQL (${dbChoice})`,
    };
  }

  // 3. Transform Node.js + Express files if server/ exists
  const dbFileIdx = files.findIndex((f) => f.path === 'server/src/config/db.js');
  if (dbFileIdx !== -1) {
    const oldDbContent = files[dbFileIdx].content || '';
    const connectPos = oldDbContent.indexOf('export const connectDB');
    const preservedPrefix = (connectPos !== -1 ? oldDbContent.slice(0, connectPos) : '')
      .replace(/import\s+mongoose\s+from\s+['"]mongoose['"];?\r?\n?/g, '')
      .replace(/export\s+const\s+isDBConnected\s*=[^;]+;\r?\n?/g, '')
      .replace(/let\s+dbConnected\s*=[^;]+;\r?\n?/g, '')
      .trim();

    const safePrefix = preservedPrefix || `import bcrypt from 'bcryptjs';\nconst defaultPasswordHash = bcrypt.hashSync('password123', 10);\nexport const memoryStore = { users: [{ _id: 'usr-admin-001', name: 'Alex Johnson (Admin)', email: 'admin@app.com', password: defaultPasswordHash, role: 'admin' }], collections: {} };\nexport const generateMemId = (prefix = 'rec') => \`\${prefix}-\${Date.now().toString(36)}-\${Math.random().toString(36).slice(2, 6)}\`;`;

    const sqlConnectorSnippet = dbMode === 'mysql'
      ? `import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
${safePrefix}

// Controllers fall back seamlessly to memoryStore while MySQL persistence syncs writes asynchronously
export const isDBConnected = () => false;
let _sqlPool = null;

function buildBuckets() {
  const buckets = { users: memoryStore.users || [] };
  if (memoryStore.collections && typeof memoryStore.collections === 'object') {
    for (const [k, rows] of Object.entries(memoryStore.collections)) buckets[k] = rows || [];
  }
  for (const [k, val] of Object.entries(memoryStore)) {
    if (k !== 'users' && k !== 'collections' && Array.isArray(val)) buckets[k] = val;
  }
  return buckets;
}

export const syncSqlPersistence = async () => {
  if (!_sqlPool) return;
  try {
    const buckets = buildBuckets();
    for (const [col, rows] of Object.entries(buckets)) {
      for (const row of rows) {
        const rid = String(row._id || row.id || generateMemId(col.slice(0, 3)));
        row._id = rid;
        await _sqlPool.query(
          'INSERT INTO records (col, id, doc) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE doc = VALUES(doc)',
          [col, rid, JSON.stringify(row)]
        );
      }
    }
  } catch (err) {
    console.warn('[DB] MySQL sync skipped:', err.message);
  }
};

export const connectDB = async () => {
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || '${sqlDbName}';
  try {
    const bootstrap = await mysql.createConnection({ host, port, user, password, connectTimeout: 2000 });
    await bootstrap.query(\`CREATE DATABASE IF NOT EXISTS \\\`\${database}\\\`\`);
    await bootstrap.end();

    _sqlPool = mysql.createPool({ host, port, user, password, database, waitForConnections: true, connectionLimit: 5 });
    await _sqlPool.query('CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc LONGTEXT NOT NULL, PRIMARY KEY (col, id))');
    await syncSqlPersistence();
    console.log(\`[DB] Connected to MySQL: \${host}:\${port}/\${database}\`);
  } catch (err) {
    _sqlPool = null;
    console.warn('[DB] MySQL not detected locally. Running in pre-seeded MySQL-schema in-memory mode.');
  }
};`
      : dbMode === 'postgresql'
      ? `import pg from 'pg';
${safePrefix}

export const isDBConnected = () => false;
let _pgClient = null;

function buildBuckets() {
  const buckets = { users: memoryStore.users || [] };
  if (memoryStore.collections && typeof memoryStore.collections === 'object') {
    for (const [k, rows] of Object.entries(memoryStore.collections)) buckets[k] = rows || [];
  }
  for (const [k, val] of Object.entries(memoryStore)) {
    if (k !== 'users' && k !== 'collections' && Array.isArray(val)) buckets[k] = val;
  }
  return buckets;
}

export const syncSqlPersistence = async () => {
  if (!_pgClient) return;
  try {
    const buckets = buildBuckets();
    for (const [col, rows] of Object.entries(buckets)) {
      for (const row of rows) {
        const rid = String(row._id || row.id || generateMemId(col.slice(0, 3)));
        row._id = rid;
        await _pgClient.query(
          'INSERT INTO records (col, id, doc) VALUES ($1, $2, $3) ON CONFLICT (col, id) DO UPDATE SET doc = EXCLUDED.doc',
          [col, rid, JSON.stringify(row)]
        );
      }
    }
  } catch (err) {
    console.warn('[DB] PostgreSQL sync skipped:', err.message);
  }
};

export const connectDB = async () => {
  const connStr = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/${sqlDbName}';
  try {
    const client = new pg.Client({ connectionString: connStr, connectionTimeoutMillis: 2000 });
    await client.connect();
    await client.query('CREATE TABLE IF NOT EXISTS records (col VARCHAR(100) NOT NULL, id VARCHAR(120) NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (col, id))');
    _pgClient = client;
    await syncSqlPersistence();
    console.log('[DB] Connected to PostgreSQL database.');
  } catch (err) {
    _pgClient = null;
    console.warn('[DB] PostgreSQL not detected locally. Running in pre-seeded PostgreSQL-schema in-memory mode.');
  }
};`
      : `import fs from 'fs';
import path from 'path';
${safePrefix}

export const isDBConnected = () => false;
const DB_FILE = path.resolve(process.cwd(), process.env.SQLITE_PATH || 'data/app.sqlite.json');

export const syncSqlPersistence = async () => {
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(memoryStore, null, 2), 'utf8');
  } catch (err) {
    console.warn('[DB] SQLite persistence warning:', err.message);
  }
};

export const connectDB = async () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const saved = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      if (saved?.users) memoryStore.users = saved.users;
      if (saved?.collections) memoryStore.collections = saved.collections;
      for (const [k, v] of Object.entries(saved || {})) {
        if (k !== 'users' && k !== 'collections' && Array.isArray(v)) memoryStore[k] = v;
      }
      console.log(\`[DB] Loaded persistent SQLite store (\${DB_FILE})\`);
    } else {
      await syncSqlPersistence();
      console.log(\`[DB] Connected to local SQLite file store (\${DB_FILE})\`);
    }
  } catch (err) {
    console.warn('[DB] Running with pre-seeded in-memory fallback.');
  }
};`;

    files[dbFileIdx] = { ...files[dbFileIdx], content: sqlConnectorSnippet };

    // Replace mongoose dependency in server/package.json with mysql2 / pg / none
    const srvPkgIdx = files.findIndex((f) => f.path === 'server/package.json');
    if (srvPkgIdx !== -1) {
      try {
        const pkgObj = JSON.parse(files[srvPkgIdx].content);
        if (pkgObj.dependencies) {
          delete pkgObj.dependencies.mongoose;
          if (dbMode === 'mysql') pkgObj.dependencies.mysql2 = '^3.11.0';
          if (dbMode === 'postgresql') pkgObj.dependencies.pg = '^8.13.0';
        }
        files[srvPkgIdx] = { ...files[srvPkgIdx], content: JSON.stringify(pkgObj, null, 2) };
      } catch {}
    }

    // Replace Mongoose model files with clean ES stubs so zero files import 'mongoose'
    files = files.map((f) => {
      if (f.path.startsWith('server/src/models/') && f.path.endsWith('.js')) {
        return {
          ...f,
          content: `// Schema definition for ${f.name.replace('.js', '')} is managed in database/schema.sql (${dbChoice})\nexport default {};\n`,
        };
      }
      if (f.path === 'server/src/utils/seedData.js') {
        return {
          ...f,
          content: `import dotenv from 'dotenv';\nimport { connectDB, syncSqlPersistence } from '../config/db.js';\ndotenv.config();\nawait connectDB();\nawait syncSqlPersistence();\nconsole.log('Seeded ${dbChoice} store successfully.');\nprocess.exit(0);\n`,
        };
      }
      if (f.path === 'server/src/server.js' && f.content && !f.content.includes('syncSqlPersistence')) {
        let srv = f.content.replace(
          /from\s+['"]\.\/config\/db\.js['"];/,
          `from './config/db.js';`
        );
        srv = srv.replace(
          `import { connectDB, memoryStore } from './config/db.js';`,
          `import { connectDB, memoryStore, syncSqlPersistence } from './config/db.js';`
        );
        srv = srv.replace(
          `app.use(express.json());`,
          `app.use(express.json());\napp.use((req, res, next) => {\n  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {\n    res.on('finish', () => { syncSqlPersistence().catch(() => {}); });\n  }\n  next();\n});`
        );
        return { ...f, content: srv };
      }
      return f;
    });
  }

  // 4. Update .env, .env.example, server/.env, server/.env.example
  const envDbLines = dbMode === 'mysql'
    ? `DB_MODE=mysql\nMYSQL_HOST=127.0.0.1\nMYSQL_PORT=3306\nMYSQL_USER=root\nMYSQL_PASSWORD=\nMYSQL_DATABASE=${sqlDbName}`
    : dbMode === 'postgresql'
    ? `DB_MODE=postgresql\nDATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/${sqlDbName}`
    : `DB_MODE=sqlite\nSQLITE_PATH=data/app.sqlite.json`;

  for (const envPath of ['.env', '.env.example', 'server/.env', 'server/.env.example']) {
    const idx = files.findIndex((f) => f.path === envPath);
    if (idx !== -1 && files[idx].content) {
      files[idx] = {
        ...files[idx],
        content: files[idx].content.replace(/MONGODB_URI=[^\r\n]*/g, envDbLines),
      };
    }
  }

  // 5. Update docker-compose.yml if present
  const dcIdx = files.findIndex((f) => f.path === 'docker-compose.yml');
  if (dcIdx !== -1) {
    const dcContent = dbMode === 'mysql'
      ? `version: '3.8'\nservices:\n  backend:\n    build: ./server\n    ports:\n      - "5001:5001"\n    environment:\n      - PORT=5001\n      - MYSQL_HOST=mysql\n      - MYSQL_PORT=3306\n      - MYSQL_USER=root\n      - MYSQL_PASSWORD=root\n      - MYSQL_DATABASE=${sqlDbName}\n      - JWT_SECRET=super-secret-key-123\n    depends_on:\n      - mysql\n  mysql:\n    image: mysql:8.0\n    ports:\n      - "3306:3306"\n    environment:\n      - MYSQL_ROOT_PASSWORD=root\n      - MYSQL_DATABASE=${sqlDbName}\n`
      : dbMode === 'postgresql'
      ? `version: '3.8'\nservices:\n  backend:\n    build: ./server\n    ports:\n      - "5001:5001"\n    environment:\n      - PORT=5001\n      - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/${sqlDbName}\n      - JWT_SECRET=super-secret-key-123\n    depends_on:\n      - postgres\n  postgres:\n    image: postgres:16-alpine\n    ports:\n      - "5432:5432"\n    environment:\n      - POSTGRES_PASSWORD=postgres\n      - POSTGRES_DB=${sqlDbName}\n`
      : `version: '3.8'\nservices:\n  backend:\n    build: ./server\n    ports:\n      - "5001:5001"\n    environment:\n      - PORT=5001\n      - SQLITE_PATH=data/app.sqlite.json\n      - JWT_SECRET=super-secret-key-123\n    volumes:\n      - ./data:/app/data\n`;
    files[dcIdx] = { ...files[dcIdx], content: dcContent };
  }

  blueprint.techStack = { ...(blueprint.techStack || {}), database: dbChoice };
  blueprint.files = files;
  return blueprint;
}

export function applyMultiStackTargets(blueprint, techOptions = {}) {
  if (!blueprint || !Array.isArray(blueprint.files)) return blueprint;
  const feChoice = techOptions.frontend || blueprint.techStack?.frontend || 'React';
  const beChoice = techOptions.backend || blueprint.techStack?.backend || 'Node.js + Express';
  const dbChoice = techOptions.database || blueprint.techStack?.database || 'MongoDB';
  const feLow = feChoice.toLowerCase();
  const beLow = beChoice.toLowerCase();

  const isVue = feLow.includes('vue');
  const isAngular = feLow.includes('angular');
  const isHtml = feLow.includes('html') || feLow.includes('javascript');
  const isJava = beLow.includes('java') || beLow.includes('spring');
  const backendPort = resolveBackendPort(beChoice);

  let files = [...blueprint.files];

  // Update React proxy port if backend is Python or Java
  if (!isVue && !isAngular && !isHtml && backendPort !== 5001) {
    files = files.map((f) => {
      if (f.path === 'client/vite.config.js' && f.content) {
        return { ...f, content: f.content.replace(/http:\/\/127\.0\.0\.1:\d+/g, `http://127.0.0.1:${backendPort}`) };
      }
      return f;
    });
  }

  // Transform frontend to Vue / Angular / Vanilla HTML+JS if selected
  if (isVue || isAngular || isHtml) {
    files = files.filter((f) => !f.path.startsWith('client/'));
    const nextClient = isVue
      ? buildVueClientFiles(blueprint, backendPort)
      : isAngular
        ? buildAngularClientFiles(blueprint, backendPort)
        : buildVanillaHtmlClientFiles(blueprint, backendPort);
    files.push(...nextClient);
  }

  // Transform backend to Java + Spring Boot if selected
  if (isJava) {
    files = files.filter((f) => !f.path.startsWith('server/'));
    files.push(...buildJavaSpringFiles(blueprint));

    const slug = slugify(blueprint.title || 'spring-app');
    const title = `${blueprint.title || 'App'} (Spring Boot Edition)`;
    blueprint.title = title;

    const rootPkgContent = JSON.stringify({
      name: slug,
      version: '1.0.0',
      private: true,
      scripts: {
        backend: 'mvn -f backend/pom.xml spring-boot:run',
        client: 'npm run dev --prefix client',
        dev: 'concurrently -n "SPRING,CLIENT" -c "blue,green" "mvn -f backend/pom.xml spring-boot:run" "npm run dev --prefix client"',
      },
      devDependencies: { concurrently: '^8.2.2' },
    }, null, 2);

    const runBatContent = `@echo off\ntitle ${title}\nwhere mvn >nul 2>&1 || (\n  echo [ERROR] Apache Maven (mvn) is required in PATH to run Spring Boot.\n  pause\n  exit /b 1\n)\ncall npm install\ncall npm install --prefix client\necho - Frontend: http://localhost:3000\necho - Spring API: http://127.0.0.1:8081\ncall npm run dev\npause\n`;

    const setOrAdd = (p, name, category, language, content) => {
      const idx = files.findIndex((f) => f.path === p);
      const entry = { path: p, name, category, language, content };
      if (idx !== -1) files[idx] = entry;
      else files.push(entry);
    };
    setOrAdd('package.json', 'package.json', 'root', 'json', rootPkgContent);
    setOrAdd('run.bat', 'run.bat', 'root', 'bat', runBatContent);
  } else if (isVue || isAngular || isHtml) {
    // Adjust root workspace dev script & run.bat for non-React client without breaking Node Express server
    const pkgIdx = files.findIndex((f) => f.path === 'package.json');
    if (pkgIdx !== -1 && isAngular) {
      files[pkgIdx].content = JSON.stringify({
        name: slugify(blueprint.title),
        version: '1.0.0',
        private: true,
        scripts: {
          server: 'npm run start --workspace=server',
          client: 'npm run dev --workspace=client',
          dev: 'concurrently -n "SERVER,ANGULAR" -c "blue,red" "npm run start --workspace=server" "npm run dev --workspace=client"',
        },
        devDependencies: { concurrently: '^8.2.2' },
      }, null, 2);
    }
  }

  blueprint.techStack = {
    ...(blueprint.techStack || {}),
    frontend: feChoice,
    backend: beChoice,
    database: dbChoice,
  };
  blueprint.files = files;
  return applySqlDatabaseTarget(blueprint, dbChoice);
}
