/* Dash service worker. Network-first for the app shell, so a new build always
   replaces the cached copy when online; cached shell served only when offline.
   Same-origin GET requests only. Registered from index.html; unsupported
   browsers and file:// skip registration silently. */
const CACHE = 'dash-shell-v230';
const SHELL = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.add(new Request(SHELL, { cache: 'reload' })))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('dash-shell-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.cache === 'no-store' || req.cache === 'no-cache' || req.cache === 'reload') return;   /* Item 523 · a read that asks for fresh bytes goes to the network: the build stamp's manifest, Dash Performance's register and its proof reads */
  const isShell = req.mode === 'navigate' || url.href.split('#')[0].split('?')[0] === SHELL || url.pathname === new URL(self.registration.scope).pathname;
  if (isShell) {
    /* Item 495 · the phone's own copy first, refreshed in the background; a newer build is announced to the page */
    const key = url.href.split('#')[0].split('?')[0];
    const work = caches.open(CACHE).then((c) => c.match(key).then((hit) => {
      const was = hit ? hit.clone() : null;   /* 8 Dec 2026 · a newer build is judged by the page's own bytes, not by server headers, which differ between servers for the same page */
      const net = fetch(key, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone(); const fresh = res.clone(); c.put(key, copy);
          if (was) { const dig = (r) => r.arrayBuffer().then((b) => crypto.subtle.digest('SHA-256', b)).then((d) => Array.from(new Uint8Array(d)).map((x) => x.toString(16).padStart(2, '0')).join('')); Promise.all([dig(was), dig(fresh)]).then(([a, b]) => { if (a && b && a !== b) { c.put('__dash_updated__', new Response(key)); self.clients.matchAll({ type: 'window' }).then((cs) => cs.forEach((cl) => cl.postMessage({ type: 'dash-updated', page: key }))); } }).catch(() => {}); }
        }
        return res;
      }).catch(() => hit || caches.match(req));
      return { hit, net };
    }));
    e.respondWith(work.then(({ hit, net }) => hit || net));
    e.waitUntil(work.then(({ net }) => net).catch(() => {}));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});

self.addEventListener('message', (e) => {   /* Item 495 · a page that loaded before the background refresh finished asks whether a newer build arrived */
  if (!e.data || e.data.type !== 'dash-ask' || !e.source) return;
  e.waitUntil(caches.open(CACHE).then((c) => c.match('__dash_updated__').then((m) => { if (m) { c.delete('__dash_updated__'); e.source.postMessage({ type: 'dash-updated' }); } })));
});
