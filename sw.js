/* sw.js — hace que el juego se abra desde lo guardado en el móvil/PC, sin volver a bajarlo.
   - Código (html, js, css, json): primero pregunta a GitHub (así llegan las versiones nuevas); sin internet, la copia guardada.
   - Lo demás (dibujos, música, sonidos, escenario): de la copia guardada ('lgc-todo', la misma de la precarga); si no está, se baja y se guarda.
   - Música con trozos (Range): se sirve el trozo desde la copia guardada.
   - Firebase (online) no se toca. */
const V = 'v3', APP = 'lgc-app', TODO = 'lgc-todo', EXT = 'lgc-ext';
const CODIGO = /\.(html|js|css|json|webmanifest)$|\/$/;
const FUERA = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs)\//;

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function deRed(req, cache, fresco) {
  const r = await (fresco ? fetch(req.url, { cache: 'no-cache' }) : fetch(req));   /* código: pregunta siempre si hay versión nueva (si no, responde 304 y no baja nada) */
  if (cache && ((r.ok && r.status === 200) || (cache === EXT && r.type === 'opaque'))) { const c = await caches.open(cache); c.put(req.url, r.clone()).catch(() => {}); }
  return r;
}
async function primeroRed(req) {
  try { return await deRed(req, APP, true); }
  catch (e) { const r = await caches.match(req.url, { ignoreSearch: true }); if (r) return r; throw e; }
}
const VISTO = new Set();   // dibujos ya comprobados en esta sesión
async function primeroGuardado(req, cache) {
  const r = await caches.match(req.url);
  if (!r) return deRed(req, cache);
  /* dibujos: se enseña el guardado y por detrás se mira si hay uno nuevo (para que lleguen los cambios) */
  if (cache === TODO && /\.(webp|png|jpg)$/.test(req.url) && !VISTO.has(req.url)) {
    VISTO.add(req.url);
    fetch(req.url, { cache: 'no-cache' }).then(n => { if (n.ok && n.status === 200) caches.open(TODO).then(c => c.put(req.url, n)); }).catch(() => {});
  }
  return r;
}
async function trozo(req) {
  const r = await caches.match(req.url);
  if (!r) return fetch(req);
  const b = await r.blob(), m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let a = m && m[1] ? +m[1] : 0, z = m && m[2] ? +m[2] : b.size - 1;
  if (m && !m[1] && m[2]) { a = Math.max(0, b.size - +m[2]); z = b.size - 1; }
  z = Math.min(z, b.size - 1);
  return new Response(b.slice(a, z + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': r.headers.get('Content-Type') || b.type || 'application/octet-stream',
    'Content-Range': `bytes ${a}-${z}/${b.size}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (req.headers.has('range')) return e.respondWith(trozo(req));
    if (CODIGO.test(u.pathname) || req.mode === 'navigate') return e.respondWith(primeroRed(req));
    return e.respondWith(primeroGuardado(req, TODO));
  }
  if (FUERA.test(req.url)) e.respondWith(primeroGuardado(req, EXT));
});
