const prefix = 'deutsch-lernen:lektion8:';
const version = prefix + 'v7-words';
const page = new URL('./index.html', self.registration.scope).href;
const assets = ['index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'favicon-48.png', 'sync.js', 'course.js', 'legacy.js', 'legacy-diagram.js', 'app.js', 'app.css', 'words.json', 'words.css', 'words.js', 'vocab-engine.js', 'word-store.js']
  .map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === self.registration.scope ? page : url.href;
  if (!assets.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok && !response.redirected) {
        await cache.put(key, response.clone()).catch(() => {});
      } else if (response.status >= 500) {
        return (await cache.match(key)) || response;
      }
      return response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});
