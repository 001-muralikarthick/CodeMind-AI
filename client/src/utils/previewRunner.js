import React from 'react';
import { createRoot } from 'react-dom/client';
import * as LucideIcons from 'lucide-react';
import { transform } from 'sucrase';

/**
 * Expose shared React, ReactDOM (createRoot), and Proxy-guarded Lucide icons on window
 * so same-origin sandboxed iframes execute generated React modules with zero external CDN latency.
 */
export function ensurePreviewRuntimeLibs() {
  if (typeof window === 'undefined') return;
  const safeLucide = new Proxy(LucideIcons, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === 'string' && /^[A-Z]/.test(prop)) {
        return target.Sparkles || target.Box || (() => null);
      }
      return undefined;
    },
  });
  window.__CODEMIND_PREVIEW_LIBS__ = {
    React,
    ReactDOMClient: { createRoot },
    LucideIcons: safeLucide,
  };
}

function escapeScriptClose(str = '') {
  return String(str).replace(/<\/script>/gi, '<\\/script>');
}

/**
 * Builds an in-sandbox /api/* fetch interceptor seeded with project.seedStore
 * so Register, Login, Search, Create, Update, Delete, Cart, and Order flows run live!
 */
export function buildApiFetchShimScript(project) {
  const seedStore = project?.seedStore || { users: [], collections: {} };
  const usersSeed = (seedStore.users || []).map((u) => ({
    ...u,
    password: u.password || 'password123',
  }));
  const collectionsSeed = seedStore.collections || {};

  return `
<script>
(function() {
  // Isolate localStorage per sandbox iframe so generated projects never leak sessions or carts across previews
  try {
    var __memStore = {};
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: function(k) { return Object.prototype.hasOwnProperty.call(__memStore, k) ? __memStore[k] : null; },
        setItem: function(k, v) { __memStore[k] = String(v); },
        removeItem: function(k) { delete __memStore[k]; },
        clear: function() { __memStore = {}; }
      },
      configurable: true
    });
  } catch (e) {}

  var SEED_USERS = ${escapeScriptClose(JSON.stringify(usersSeed))};
  var SEED_COLLECTIONS = ${escapeScriptClose(JSON.stringify(collectionsSeed))};

  var memUsers = SEED_USERS.slice();
  if (memUsers.length === 0) {
    memUsers.push({ _id: 'usr-admin-001', name: 'Alex Johnson (Admin)', email: 'admin@app.com', role: 'admin', password: 'password123' });
    memUsers.push({ _id: 'usr-demo-002', name: 'Maya Patel', email: 'user@app.com', role: 'user', password: 'password123' });
  }
  var memCols = {};
  Object.keys(SEED_COLLECTIONS).forEach(function(k) {
    memCols[k] = Array.isArray(SEED_COLLECTIONS[k]) ? SEED_COLLECTIONS[k].map(function(r) { return Object.assign({}, r); }) : [];
  });

  function jsonResp(data, status) {
    return Promise.resolve(new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json' }
    }));
  }

  function decodeAuth(headers) {
    if (!headers) return null;
    var h = headers.Authorization || headers.authorization || (typeof headers.get === 'function' ? headers.get('Authorization') : '');
    if (!h || h.indexOf('Bearer ') !== 0) return null;
    var tok = h.slice(7).trim();
    var uid = tok.replace(/^preview-tok-/, '');
    return memUsers.find(function(u) { return u._id === uid; }) || memUsers[0];
  }

  var origFetch = window.fetch.bind(window);
  window.fetch = function(input, init) {
    var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    if (urlStr.indexOf('/api/') === -1 && urlStr.indexOf('/api') !== 0) {
      return origFetch(input, init);
    }

    var method = ((init && init.method) || 'GET').toUpperCase();
    var body = {};
    try {
      if (init && init.body) body = JSON.parse(init.body);
    } catch (e) {}

    var apiPath = urlStr.replace(/^https?:\\/\\/[^/]+/, '');
    var parts = apiPath.split('?');
    var route = parts[0].replace(/^\\/api\\/?/, '').replace(/\\/$/, '');
    var qs = new URLSearchParams(parts[1] || '');
    var segs = route ? route.split('/') : [];

    // Health
    if (route === 'health') {
      return jsonResp({ status: 'online', mode: 'live-sandbox' }, 200);
    }

    // Auth endpoints
    if (route === 'auth/register' && method === 'POST') {
      var email = String(body.email || '').trim().toLowerCase();
      var name = String(body.name || '').trim() || email.split('@')[0];
      if (!email || !body.password) return jsonResp({ message: 'Email and password are required' }, 400);
      if (memUsers.some(function(u) { return String(u.email).toLowerCase() === email; })) {
        return jsonResp({ message: 'Account already exists with this email' }, 400);
      }
      var createdUser = { _id: 'usr-' + Date.now(), name: name, email: email, role: body.role || 'user', password: body.password };
      memUsers.push(createdUser);
      return jsonResp({ _id: createdUser._id, name: createdUser.name, email: createdUser.email, role: createdUser.role, token: 'preview-tok-' + createdUser._id }, 201);
    }

    if (route === 'auth/login' && method === 'POST') {
      var loginEmail = String(body.email || '').trim().toLowerCase();
      var found = memUsers.find(function(u) { return String(u.email).toLowerCase() === loginEmail && (!u.password || u.password === body.password); });
      if (!found) return jsonResp({ message: 'Invalid email or password' }, 401);
      return jsonResp({ _id: found._id, name: found.name, email: found.email, role: found.role, token: 'preview-tok-' + found._id }, 200);
    }

    if (route === 'auth/me') {
      var me = decodeAuth(init && init.headers);
      if (!me) return jsonResp({ message: 'Not authorized' }, 401);
      return jsonResp({ _id: me._id, name: me.name, email: me.email, role: me.role }, 200);
    }

    if (route === 'orders/myorders') {
      return jsonResp(memCols.orders || [], 200);
    }

    if (route === 'matches/records') {
      var done = (memCols.matches || []).filter(function(m) { return m.status === 'Completed'; });
      return jsonResp({ totalCompletedMatches: done.length, records: done }, 200);
    }

    if (route === 'reports/sales') {
      return jsonResp({
        summary: { totalRevenue: '16612.75', totalOrders: 552, averageOrderValue: '30.10', growthRate: '+18.4%' },
        dailyBreakdown: [{ day: 'Mon', rev: 1420 }, { day: 'Tue', rev: 1890 }, { day: 'Wed', rev: 1650 }, { day: 'Thu', rev: 2100 }, { day: 'Fri', rev: 2950 }],
        topProducts: [{ name: 'Featured Item', sold: 140, total: '$4,200', share: '25%' }]
      }, 200);
    }

    if (segs[0] === 'users' && method === 'GET') {
      return jsonResp(memUsers.map(function(u) { return { _id: u._id, name: u.name, email: u.email, role: u.role }; }), 200);
    }

    // Collection routes: /api/:collection or /api/:collection/:id
    var col = segs[0] || 'items';
    if (!memCols[col]) memCols[col] = [];
    var rows = memCols[col];

    if (segs.length === 1 && method === 'GET') {
      var q = (qs.get('search') || qs.get('keyword') || '').trim().toLowerCase();
      var cat = (qs.get('category') || qs.get('cuisine') || '').trim().toLowerCase();
      var filtered = rows.filter(function(r) {
        if (cat && cat !== 'all') {
          var rc = String(r.category || r.cuisine || '').toLowerCase();
          if (rc.indexOf(cat) === -1) return false;
        }
        if (q) {
          return JSON.stringify(r).toLowerCase().indexOf(q) !== -1;
        }
        return true;
      });
      return jsonResp(filtered, 200);
    }

    if (segs.length === 2 && method === 'GET') {
      var id = segs[1];
      var match = rows.find(function(r) { return String(r._id || r.id) === id; });
      if (!match) return jsonResp({ message: 'Record not found' }, 404);
      if (col === 'restaurants') {
        var menu = (memCols.menuitems || []).filter(function(m) { return String(m.restaurant) === id; });
        return jsonResp({ restaurant: match, menu: menu }, 200);
      }
      if (col === 'teams') {
        var players = (memCols.players || []).filter(function(p) { return String((p.team && p.team._id) || p.team) === id; });
        return jsonResp({ team: match, players: players }, 200);
      }
      return jsonResp(match, 200);
    }

    // Protected write endpoints check auth cleanly (matches Option 2)
    var authUser = decodeAuth(init && init.headers);
    if (!authUser) {
      return jsonResp({ message: 'Not authorized, please sign in first' }, 401);
    }

    if (segs.length === 1 && method === 'POST') {
      var newRec = Object.assign({ _id: col.slice(0, 3) + '-' + Date.now(), createdAt: new Date().toISOString() }, body);
      rows.unshift(newRec);
      return jsonResp(newRec, 201);
    }

    if (segs.length >= 2 && method === 'PUT') {
      var targetId = segs[1];
      var idx = rows.findIndex(function(r) { return String(r._id || r.id) === targetId; });
      if (idx === -1) return jsonResp({ message: 'Record not found' }, 404);
      if (segs[2] === 'score') {
        var m = rows[idx];
        var inn = m.currentInnings || 'teamA';
        var sk = inn === 'teamA' ? 'teamAScore' : 'teamBScore';
        var sc = Object.assign({ runs: 0, wickets: 0, overs: 0, balls: 0 }, m[sk] || {});
        sc.runs += Number(body.runsToAdd || 0);
        if (body.isWicket && sc.wickets < 10) sc.wickets += 1;
        m[sk] = sc;
        return jsonResp(m, 200);
      }
      rows[idx] = Object.assign({}, rows[idx], body, { updatedAt: new Date().toISOString() });
      return jsonResp(rows[idx], 200);
    }

    if (segs.length === 2 && method === 'DELETE') {
      var delId = segs[1];
      memCols[col] = rows.filter(function(r) { return String(r._id || r.id) !== delId; });
      return jsonResp({ message: 'Removed successfully' }, 200);
    }

    return jsonResp({ message: 'Endpoint not found in sandbox: ' + apiPath }, 404);
  };
})();
</script>`;
}

function normalizePath(p = '') {
  return p.replace(/\\/g, '/').replace(/^\/+/, '');
}

function resolveImportPath(fromPath, spec) {
  if (!spec.startsWith('.')) return spec;
  const dirParts = normalizePath(fromPath).split('/');
  dirParts.pop();
  for (const seg of spec.split('/')) {
    if (seg === '.' || !seg) continue;
    if (seg === '..') dirParts.pop();
    else dirParts.push(seg);
  }
  return dirParts.join('/');
}

/**
 * Compiles generated React (client/src/*) or Vanilla HTML+JS (client/index.html + client/src/*)
 * directly into an executable iframe srcDoc string!
 */
export function compileLiveProjectToSrcDoc(project) {
  const files = Array.isArray(project?.files) ? project.files : [];
  if (!files.length) return { srcDoc: null, runtimeMode: null, error: null };

  const fe = String(project?.techStack?.frontend || '').toLowerCase();
  const shimScript = buildApiFetchShimScript(project);

  // Mode 1: Vanilla HTML, CSS, JavaScript
  if (fe.includes('html') || fe.includes('javascript') || files.some((f) => f.path === 'client/src/app.js')) {
    const htmlFile = files.find((f) => f.path === 'client/index.html');
    const cssFile = files.find((f) => f.path === 'client/src/styles.css');
    const apiFile = files.find((f) => f.path === 'client/src/api.js');
    const appFile = files.find((f) => f.path === 'client/src/app.js');

    if (htmlFile && appFile) {
      try {
        const modules = {};
        if (apiFile) {
          modules['api'] = transform(apiFile.content || '', { transforms: ['imports'] }).code;
        }
        modules['app'] = transform(appFile.content || '', { transforms: ['imports'] }).code;

        const bundleRunner = `
<script>
(function() {
  var __MODS__ = ${escapeScriptClose(JSON.stringify(modules))};
  var __CACHE__ = {};
  function __req__(name) {
    var key = name.indexOf('api') !== -1 ? 'api' : 'app';
    if (__CACHE__[key]) return __CACHE__[key].exports;
    var mod = { exports: {} };
    __CACHE__[key] = mod;
    var fn = new Function('require', 'module', 'exports', __MODS__[key] || '');
    fn(__req__, mod, mod.exports);
    return mod.exports;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { __req__('app'); });
  } else {
    __req__('app');
  }
})();
</script>`;

        let doc = htmlFile.content || '';
        // Strip external relative links that would 404 in srcDoc and replace with inline css/runner
        doc = doc.replace(/<link[^>]*href=["']\/src\/styles\.css["'][^>]*>/i, `<style>${cssFile?.content || ''}</style>`);
        doc = doc.replace(/<script[^>]*src=["']\/src\/app\.js["'][^>]*><\/script>/i, '');
        doc = doc.replace(/<head>/i, `<head>\n${shimScript}`);
        doc = doc.replace(/<\/body>/i, `${bundleRunner}\n</body>`);
        return { srcDoc: doc, runtimeMode: 'html-live', error: null };
      } catch (err) {
        return { srcDoc: null, runtimeMode: null, error: err?.message || 'HTML bundle failed' };
      }
    }
  }

  // Mode 2: Full React (Vite + JSX) Live Compiler via Sucrase
  const appEntry = files.find((f) => f.path === 'client/src/App.jsx' || f.path === 'client/src/App.js');
  if (appEntry && !fe.includes('vue') && !fe.includes('angular')) {
    try {
      ensurePreviewRuntimeLibs();
      const moduleMap = {};
      for (const f of files) {
        const p = normalizePath(f.path);
        if (!p.startsWith('client/src/')) continue;
        if (p.endsWith('.css')) {
          moduleMap[p] = 'module.exports = {};';
          continue;
        }
        if (p.endsWith('.js') || p.endsWith('.jsx')) {
          const transformed = transform(f.content || '', {
            transforms: ['jsx', 'imports'],
            production: true,
          }).code;
          moduleMap[p] = transformed;
        }
      }

      const cssContent = files.find((f) => f.path === 'client/src/index.css')?.content || '';
      const entryKey = normalizePath(appEntry.path);

      const runnerHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${(project?.title || 'CodeMind Live App').replace(/</g, '&lt;')}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    ${cssContent.replace(/@tailwind[^;]+;/g, '')}
  </style>
  ${shimScript}
</head>
<body class="bg-slate-950 text-slate-100 antialiased">
  <div id="root"></div>
  <script>
  (function() {
    var libs = window.parent.__CODEMIND_PREVIEW_LIBS__;
    if (!libs) {
      document.getElementById('root').innerHTML = '<div style="padding:24px;color:#f87171;font-family:sans-serif">Preview runtime libraries unavailable.</div>';
      return;
    }
    var React = libs.React;
    var createRoot = libs.ReactDOMClient.createRoot;
    var LucideIcons = libs.LucideIcons;
    var MODULES = ${escapeScriptClose(JSON.stringify(moduleMap))};
    var CACHE = {};

    function resolveFile(fromFile, spec) {
      if (spec === 'react') return '__react__';
      if (spec === 'react-dom' || spec === 'react-dom/client') return '__reactdom__';
      if (spec === 'lucide-react') return '__lucide__';
      if (!spec.startsWith('.')) return null;

      var dir = fromFile.split('/');
      dir.pop();
      spec.split('/').forEach(function(seg) {
        if (!seg || seg === '.') return;
        if (seg === '..') dir.pop();
        else dir.push(seg);
      });
      var base = dir.join('/');
      var candidates = [base, base + '.jsx', base + '.js', base + '/index.jsx', base + '/index.js', base + '.css'];
      for (var i = 0; i < candidates.length; i++) {
        if (Object.prototype.hasOwnProperty.call(MODULES, candidates[i])) return candidates[i];
      }
      return null;
    }

    function makeRequire(currentFile) {
      return function(spec) {
        var resolved = resolveFile(currentFile, spec);
        if (resolved === '__react__') return React;
        if (resolved === '__reactdom__') return libs.ReactDOMClient;
        if (resolved === '__lucide__') return LucideIcons;
        if (!resolved) return {};
        if (CACHE[resolved]) return CACHE[resolved].exports;

        var mod = { exports: {} };
        CACHE[resolved] = mod;
        var fn = new Function('require', 'module', 'exports', 'React', MODULES[resolved]);
        fn(makeRequire(resolved), mod, mod.exports, React);
        return mod.exports;
      };
    }

    try {
      var entryExports = makeRequire(${JSON.stringify(entryKey)})('./${entryKey.split('/').pop()}');
      var AppComp = entryExports.default || entryExports;

      function SandboxErrorBoundary(props) {
        return props.children;
      }
      class RuntimeBoundary extends React.Component {
        constructor(props) { super(props); this.state = { err: null }; }
        static getDerivedStateFromError(err) { return { err: err }; }
        render() {
          if (this.state.err) {
            return React.createElement('div', { style: { padding: '24px', color: '#fca5a5', background: '#0f172a', minHeight: '100vh', fontFamily: 'monospace', fontSize: '12px' } },
              React.createElement('h3', { style: { fontWeight: 'bold', marginBottom: '8px', color: '#f87171' } }, 'Live Preview Runtime Error'),
              String(this.state.err && this.state.err.message ? this.state.err.message : this.state.err)
            );
          }
          return this.props.children;
        }
      }

      var root = createRoot(document.getElementById('root'));
      root.render(React.createElement(RuntimeBoundary, null, React.createElement(AppComp)));
    } catch (err) {
      document.getElementById('root').innerHTML = '<div style="padding:24px;color:#fca5a5;background:#0f172a;min-height:100vh;font-family:monospace;font-size:12px"><b>Preview compile error:</b> ' + String(err && err.message ? err.message : err) + '</div>';
    }
  })();
  </script>
</body>
</html>`;

      return { srcDoc: runnerHtml, runtimeMode: 'react-live', error: null };
    } catch (err) {
      return { srcDoc: null, runtimeMode: null, error: err?.message || 'React bundle failed' };
    }
  }

  return { srcDoc: null, runtimeMode: null, error: null };
}
