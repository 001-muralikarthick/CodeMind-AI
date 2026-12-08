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

function resolveUiTheme(title = '', prompt = '') {
  const d = `${title} ${prompt}`.toLowerCase();
  if (d.includes('hospital') || d.includes('clinic') || d.includes('patient') || d.includes('doctor')) {
    return { isLight: true, accent: '#059669', accentClass: 'bg-emerald-600 hover:bg-emerald-500 text-white', hero: 'from-emerald-600 to-teal-700', pageBg: 'bg-slate-50 text-slate-900', cardBg: 'bg-white border-slate-200', inputBg: 'bg-slate-50 border-slate-300 text-slate-900', layout: 'table' };
  }
  if (d.includes('school') || d.includes('student') || d.includes('library') || d.includes('course')) {
    return { isLight: true, accent: '#2563eb', accentClass: 'bg-blue-600 hover:bg-blue-500 text-white', hero: 'from-blue-600 to-indigo-700', pageBg: 'bg-indigo-50/40 text-slate-900', cardBg: 'bg-white border-indigo-100', inputBg: 'bg-slate-50 border-slate-300 text-slate-900', layout: 'table' };
  }
  if (d.includes('movie') || d.includes('cinema') || d.includes('ticket') || d.includes('cinetix')) {
    return { isLight: false, accent: '#e11d48', accentClass: 'bg-rose-600 hover:bg-rose-500 text-white', hero: 'from-rose-600 via-fuchsia-700 to-zinc-900', pageBg: 'bg-zinc-950 text-white', cardBg: 'bg-zinc-900 border-zinc-800', inputBg: 'bg-zinc-950 border-zinc-800 text-white', layout: 'showcase' };
  }
  if (d.includes('hotel') || d.includes('real estate') || d.includes('property') || d.includes('travel')) {
    return { isLight: true, accent: '#0284c7', accentClass: 'bg-sky-600 hover:bg-sky-500 text-white', hero: 'from-sky-600 to-teal-700', pageBg: 'bg-stone-50 text-stone-900', cardBg: 'bg-white border-stone-200', inputBg: 'bg-stone-50 border-stone-300 text-stone-900', layout: 'showcase' };
  }
  if (d.includes('food') || d.includes('restaurant') || d.includes('tastedash')) {
    return { isLight: false, accent: '#f59e0b', accentClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950', hero: 'from-amber-500 to-orange-600', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'cards' };
  }
  if (d.includes('cricket') || d.includes('cricpulse')) {
    return { isLight: false, accent: '#10b981', accentClass: 'bg-emerald-600 hover:bg-emerald-500 text-white', hero: 'from-emerald-600 to-green-800', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'list' };
  }
  if (d.includes('gym') || d.includes('fitness') || d.includes('fitpulse')) {
    return { isLight: false, accent: '#f59e0b', accentClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950', hero: 'from-amber-500 to-orange-700', pageBg: 'bg-neutral-950 text-white', cardBg: 'bg-neutral-900 border-neutral-800', inputBg: 'bg-neutral-950 border-neutral-800 text-white', layout: 'list' };
  }
  return { isLight: false, accent: '#6366f1', accentClass: 'bg-indigo-600 hover:bg-indigo-500 text-white', hero: 'from-indigo-600 to-purple-700', pageBg: 'bg-slate-950 text-white', cardBg: 'bg-slate-900 border-slate-800', inputBg: 'bg-slate-950 border-slate-800 text-white', layout: 'cards' };
}

function extractEntitySpecs(blueprint) {
  const seedCols = blueprint?.seedStore?.collections || {};
  const schemaCols = blueprint?.schemaDesign?.collections || [];
  const specs = [];

  for (const col of schemaCols) {
    const rawName = String(col.name || '').toLowerCase();
    if (!rawName || rawName === 'users' || rawName === 'orders' && blueprint?.seedStore?.domainType === 'ecommerce') continue;
    if (rawName === 'menuitems') continue;
    const fields = (col.fields || [])
      .map((f) => ({ name: f.name, label: formatLabel(f.name), type: String(f.type || 'String') }))
      .filter((f) => f.name && !['_id', 'createdAt', 'updatedAt', 'createdBy', 'password', 'user', 'teamA', 'teamB'].includes(f.name));
    if (fields.length > 0) {
      const singular = rawName.endsWith('s') ? rawName.slice(0, -1) : rawName;
      specs.push({
        key: rawName,
        label: singular.charAt(0).toUpperCase() + singular.slice(1),
        description: col.description || `Manage ${rawName}`,
        fields: fields.slice(0, 5),
      });
    }
  }

  if (specs.length === 0) {
    for (const [colKey, rows] of Object.entries(seedCols)) {
      if (colKey === 'users' || colKey === 'orders' || colKey === 'menuitems') continue;
      const sample = rows?.[0] || { title: 'Sample', status: 'Active' };
      const fields = Object.keys(sample)
        .filter((k) => !['_id', 'createdAt', 'updatedAt', 'createdBy', 'teamAScore', 'teamBScore'].includes(k))
        .slice(0, 5)
        .map((k) => ({
          name: k,
          label: formatLabel(k),
          type: typeof sample[k] === 'number' ? 'Number' : 'String',
        }));
      const singular = colKey.endsWith('s') ? colKey.slice(0, -1) : colKey;
      specs.push({
        key: colKey,
        label: singular.charAt(0).toUpperCase() + singular.slice(1),
        description: `Manage ${colKey}`,
        fields: fields.length ? fields : [{ name: 'title', label: 'Title', type: 'String' }],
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
  const theme = resolveUiTheme(title, blueprint.prompt || '');
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';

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
const DEMO_EMAIL = ${JSON.stringify(demoEmail)};
const ENTITIES = ${JSON.stringify(entities)};
const LAYOUT_TYPE = ${JSON.stringify(theme.layout)};

const activeTab = ref('overview');
const user = ref(null);
const authOpen = ref(false);
const authMode = ref('login');
const authForm = ref({ name: '', email: DEMO_EMAIL, password: 'password123' });
const counts = ref({});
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

async function ensureAuth() {
  try {
    const saved = localStorage.getItem('user');
    if (saved) user.value = JSON.parse(saved);
  } catch {}
  if (!localStorage.getItem('token')) {
    try {
      const res = await api.login(DEMO_EMAIL, 'password123');
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res));
      user.value = res;
    } catch {}
  }
}

async function loadCounts() {
  const next = {};
  for (const ent of ENTITIES) {
    try {
      const rows = await api.list(ent.key);
      next[ent.key] = Array.isArray(rows) ? rows.length : 0;
    } catch {
      next[ent.key] = 0;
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
    items.value = Array.isArray(data) ? data : [];
  } catch (err) {
    showToast('error', err.message);
  } finally {
    loading.value = false;
  }
}

watch([activeTab, search], () => {
  if (activeTab.value === 'overview') loadCounts();
  loadItems();
});

onMounted(async () => {
  await ensureAuth();
  await loadCounts();
  await loadItems();
});

function openCreate() {
  editingId.value = null;
  const blank = {};
  activeEntity.value.fields.forEach((f) => { blank[f.name] = ''; });
  formData.value = blank;
  modalOpen.value = true;
}

function openEdit(item) {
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
    if (String(err.message).toLowerCase().includes('authorized')) authOpen.value = true;
  }
}

async function deleteRecord(id) {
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
    showToast('success', 'Signed in as ' + res.name);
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
  <div class="min-h-screen ${theme.pageBg} flex flex-col font-sans">
    <nav class="border-b ${theme.isLight ? 'bg-white/95 border-slate-200' : 'bg-slate-900/90 border-slate-800'} sticky top-0 z-30">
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
          <button v-else @click="authOpen = true" class="px-3.5 py-1.5 rounded-xl text-xs font-bold ${theme.accentClass}">Sign In</button>
        </div>
      </div>
    </nav>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <template v-if="activeTab === 'overview'">
        <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${theme.hero} text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 border border-white/15">VUE 3 + TAILWIND ARCHITECTURE</span>
            <h1 class="text-2xl sm:text-4xl font-black tracking-tight">{{ APP_TITLE }}</h1>
            <p class="text-xs sm:text-sm text-white/85">{{ APP_OVERVIEW }}</p>
          </div>
          <button @click="activeTab = ENTITIES[0].key" class="px-5 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs shadow-lg shrink-0 self-start lg:self-auto">
            Open {{ ENTITIES[0].label }}s →
          </button>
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

    <!-- Auth Modal -->
    <div v-if="authOpen" class="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <form @submit.prevent="submitAuth" class="border rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl ${theme.cardBg}">
        <h3 class="text-lg font-extrabold">{{ authMode === 'login' ? 'Sign In' : 'Create Account' }}</h3>
        <input v-if="authMode === 'register'" v-model="authForm.name" placeholder="Full Name" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <input v-model="authForm.email" type="email" placeholder="Email" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <input v-model="authForm.password" type="password" placeholder="Password" required class="w-full border rounded-xl px-3.5 py-2 text-xs ${theme.inputBg}" />
        <div class="flex justify-between items-center text-xs">
          <button type="button" @click="authMode = authMode === 'login' ? 'register' : 'login'" class="underline opacity-75">
            {{ authMode === 'login' ? 'Need an account?' : 'Already registered?' }}
          </button>
          <button type="submit" class="px-4 py-2 rounded-xl font-bold ${theme.accentClass}">Continue</button>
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
  const theme = resolveUiTheme(title, blueprint.prompt || '');
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';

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
<body class="${theme.pageBg} min-h-screen flex flex-col font-sans">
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
  </header>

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

  <div id="toastBox" class="hidden fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50"></div>

  <script type="module" src="/src/app.js"></script>
</body>
</html>
`;

  const appJs = `import { api } from './api.js';

const APP_TITLE = ${JSON.stringify(title)};
const APP_OVERVIEW = ${JSON.stringify(overview)};
const DEMO_EMAIL = ${JSON.stringify(demoEmail)};
const ENTITIES = ${JSON.stringify(entities)};
const THEME = ${JSON.stringify(theme)};

let activeTab = 'overview';
let editingId = null;
let currentUser = null;

function showToast(type, msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.className = 'fixed bottom-5 right-5 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl z-50 ' + (type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white');
  box.classList.remove('hidden');
  setTimeout(() => box.classList.add('hidden'), 3200);
}

async function initAuth() {
  try {
    const saved = localStorage.getItem('user');
    if (saved) currentUser = JSON.parse(saved);
  } catch {}
  if (!localStorage.getItem('token')) {
    try {
      const res = await api.login(DEMO_EMAIL, 'password123');
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res));
      currentUser = res;
    } catch {}
  }
}

function renderNav() {
  const nav = document.getElementById('navTabs');
  const tabs = [{ key: 'overview', label: 'Overview' }, ...ENTITIES.map((e) => ({ key: e.key, label: e.label + 's' }))];
  nav.innerHTML = tabs.map((t) => {
    const cls = activeTab === t.key ? THEME.accentClass : 'opacity-70 hover:opacity-100';
    return \`<button data-tab="\${t.key}" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap \${cls}">\${t.label}</button>\`;
  }).join('');
  nav.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderPage(); });
  });

  const authBox = document.getElementById('authControls');
  authBox.innerHTML = currentUser
    ? \`<span class="hidden sm:inline text-xs font-semibold opacity-75">Hi, \${currentUser.name}</span><button id="logoutBtn" class="px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold">Sign Out</button>\`
    : \`<button id="demoLoginBtn" class="px-3.5 py-1.5 rounded-xl text-xs font-bold \${THEME.accentClass}">Demo Sign In</button>\`;

  const outBtn = document.getElementById('logoutBtn');
  if (outBtn) outBtn.addEventListener('click', () => { localStorage.removeItem('token'); localStorage.removeItem('user'); currentUser = null; renderNav(); });
  const inBtn = document.getElementById('demoLoginBtn');
  if (inBtn) inBtn.addEventListener('click', async () => { await initAuth(); renderNav(); showToast('success', 'Signed in!'); });
}

function openRecordModal(entity, item = null) {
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

async function renderPage() {
  renderNav();
  const root = document.getElementById('appRoot');
  if (activeTab === 'overview') {
    const counts = {};
    for (const ent of ENTITIES) {
      try {
        const list = await api.list(ent.key);
        counts[ent.key] = Array.isArray(list) ? list.length : 0;
      } catch { counts[ent.key] = 0; }
    }
    root.innerHTML = \`
      <div class="rounded-3xl p-6 sm:p-8 bg-gradient-to-br \${THEME.hero} text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/30 border border-white/15">VANILLA HTML + CSS + JAVASCRIPT</span>
          <h1 class="text-2xl sm:text-4xl font-black">\${APP_TITLE}</h1>
          <p class="text-xs sm:text-sm text-white/85">\${APP_OVERVIEW}</p>
        </div>
        <button id="exploreFirstBtn" class="px-5 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs shadow-lg self-start lg:self-auto">Explore \${ENTITIES[0].label}s →</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        \${ENTITIES.map((e) => \`<div data-go="\${e.key}" class="cursor-pointer p-5 rounded-2xl border \${THEME.cardBg} shadow-sm flex items-center justify-between"><div><div class="text-xs opacity-70 font-semibold">Total \${e.label}s</div><div class="text-3xl font-black mt-1">\${counts[e.key] ?? 0}</div><div class="text-[11px] opacity-60 mt-1">\${e.description}</div></div><span class="text-xs font-bold px-3 py-1 rounded-xl \${THEME.accentClass}">Open</span></div>\`).join('')}
      </div>
    \`;
    document.getElementById('exploreFirstBtn').addEventListener('click', () => { activeTab = ENTITIES[0].key; renderPage(); });
    root.querySelectorAll('[data-go]').forEach((card) => card.addEventListener('click', () => { activeTab = card.dataset.go; renderPage(); }));
    return;
  }

  const ent = ENTITIES.find((e) => e.key === activeTab) || ENTITIES[0];
  let rows = [];
  try { rows = await api.list(ent.key); } catch (err) { showToast('error', err.message); }

  root.innerHTML = \`
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
      <div><h2 class="text-2xl font-black">\${ent.label} Management</h2><p class="text-xs opacity-70 mt-1">\${ent.description}</p></div>
      <button id="addRecordBtn" class="px-4 py-2.5 rounded-xl text-xs font-bold shadow \${THEME.accentClass} self-start sm:self-auto">+ Add \${ent.label}</button>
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
  document.getElementById('addRecordBtn').addEventListener('click', () => openRecordModal(ent));
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    const found = rows.find((r) => String(r._id || r.id) === b.dataset.edit);
    if (found) openRecordModal(ent, found);
  }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    try { await api.remove(ent.key, b.dataset.del); showToast('success', 'Deleted'); renderPage(); } catch (err) { showToast('error', err.message); }
  }));
}

document.getElementById('brandBtn').addEventListener('click', () => { activeTab = 'overview'; renderPage(); });
document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('recordModal').classList.add('hidden'));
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

initAuth().then(renderPage);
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
  const theme = resolveUiTheme(title, blueprint.prompt || '');
  const entities = extractEntitySpecs(blueprint);
  const demoEmail = blueprint?.seedStore?.users?.[0]?.email || 'admin@app.com';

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
            <button *ngIf="!user" (click)="demoLogin()" class="px-3.5 py-1.5 rounded-xl text-xs font-bold ${theme.accentClass}">Demo Sign In</button>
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
  entities: EntitySpec[] = ${JSON.stringify(entities)};
  activeTab = 'overview';
  user: any = null;
  counts: Record<string, number> = {};
  items: any[] = [];
  modalOpen = false;
  editingId: string | null = null;
  formData: Record<string, any> = {};
  toast: { type: string; message: string } | null = null;

  get currentEntity(): EntitySpec {
    return this.entities.find((e) => e.key === this.activeTab) || this.entities[0];
  }

  async ngOnInit() {
    await this.demoLogin(true);
    await this.loadCounts();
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
        this.counts[ent.key] = Array.isArray(list) ? list.length : 0;
      } catch { this.counts[ent.key] = 0; }
    }
  }

  async loadItems() {
    try {
      this.items = await this.request('/api/' + this.currentEntity.key);
    } catch (e: any) { this.notify('error', e.message); }
  }

  openCreate() {
    this.editingId = null;
    this.formData = {};
    this.currentEntity.fields.forEach((f) => (this.formData[f.name] = ''));
    this.modalOpen = true;
  }

  openEdit(item: any) {
    this.editingId = item._id || item.id;
    this.formData = {};
    this.currentEntity.fields.forEach((f) => (this.formData[f.name] = item[f.name] ?? ''));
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

export function applyMultiStackTargets(blueprint, techOptions = {}) {
  if (!blueprint || !Array.isArray(blueprint.files)) return blueprint;
  const feChoice = techOptions.frontend || blueprint.techStack?.frontend || 'React';
  const beChoice = techOptions.backend || blueprint.techStack?.backend || 'Node.js + Express';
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
  };
  blueprint.files = files;
  return blueprint;
}
