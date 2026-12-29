// İnternetsiz çalışma. Önce ağdan taze sürüm alınır, ağ yoksa kayıtlı kopya açılır.
const PREFIX = 'bubblebom-';
const CACHE = PREFIX + 'v4';
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'src/main.js', 'src/art.js', 'src/audio.js', 'src/ui.js', 'src/scenes.js', 'src/items.js', 'src/privacy.js', 'privacy.html', 'src/i18n.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Aynı github.io adresindeki başka projelerin önbelleğine dokunma
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request.url, { cache: 'no-cache' });
      if (res.ok && !new URL(e.request.url).search) e.waitUntil(cache.put(e.request.url, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request.url, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
