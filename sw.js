/* Preparatório SUSEME: funciona offline depois da primeira visita */
const V = 'suseme-v10';
const CORE = ['./', 'index.html', 'app.js', 'dados.json', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V); await c.addAll(CORE);
    try { const d = await (await fetch('dados.json', { cache: 'no-store' })).json(); const extra = [...new Set([...d.exams.map(x => x.pdf), ...d.q.map(x => x.im)].filter(Boolean))]; await Promise.all(extra.map(u => c.add(u).catch(() => {}))); } catch (err) {}
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); const same = url.origin === location.origin;
  const isCore = same && (req.mode === 'navigate' || /\/(index\.html|app\.js|dados\.json|manifest\.json)?$/.test(url.pathname) || /\.(html|js|json)$/.test(url.pathname));
  if (isCore) { // rede primeiro, para receber atualizações; sem rede, usa a cópia
    e.respondWith((async () => { const c = await caches.open(V); try { const r = await fetch(req, { cache: 'no-store' }); if (r.ok) c.put(req.mode === 'navigate' ? 'index.html' : req, r.clone()); return r; } catch (err) { return (await c.match(req, { ignoreSearch: true })) || (await c.match('index.html')); } })());
    return;
  }
  if (same || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { // cache primeiro para PDFs, imagens e fontes
    e.respondWith((async () => { const c = await caches.open(V); const hit = await c.match(req); if (hit) return hit; try { const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; } catch (err) { return hit || Response.error(); } })());
  }
});
