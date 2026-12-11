/* Offline support for the installed app. Network first, so the daily data and page updates show as soon as they are
   published; the last copy that loaded is the fallback when there is no connection. Maps and fonts are not cached. */
const V = 'mwh-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/qr-app.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const key = r.mode === 'navigate' ? 'index.html' : u.pathname;   // one copy per file, whatever the ?v= query
  // pages are always revalidated with the server (cheap: a 304 when nothing changed), so a new version shows on the next open
  e.respondWith((r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r)).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); }
    return res;
  }).catch(() => caches.match(key).then(m => m || Response.error())));
});
