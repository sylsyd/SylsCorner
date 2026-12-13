// Keeps the game on the device so it also runs offline: the page is stored straight away, and every other file
// the first time it is fetched (the game quietly fetches the rest of the chapters in the background).
// Change VERSION whenever the game is updated so devices fetch the new files.
const VERSION = 'henrylee-v50';
const FILES = ["./", "index.html", "manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('henrylee-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  const page = e.request.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(new URL(e.request.url).pathname);
  if(page){   // the game itself: newest version when online, saved copy when offline
    e.respondWith(fetch(e.request).then(r => { if(r && r.ok){ const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, {cacheName: VERSION, ignoreSearch: true}).then(h => h || caches.match('index.html', {cacheName: VERSION}))));
    return;
  }
  // everything else: the saved copy if there is one (no second download), otherwise fetch it once and keep it
  e.respondWith(caches.match(e.request, {cacheName: VERSION, ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => {
    if(r && (r.ok || r.type === 'opaque')){ const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r; })));
});
