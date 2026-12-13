const CACHE = 'little-ayah-shell-v2';
const SHELL = ['./', './manifest.webmanifest'];
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  const sameOrigin = requestUrl.origin === self.location.origin;
  const quranSource = ['api.quran.com', 'audio.qurancdn.com'].includes(requestUrl.hostname);
  if (!sameOrigin && !quranSource) return;
  if (event.request.headers.has('range')) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      const shouldCache = response.ok && (
        sameOrigin ? event.request.destination !== 'audio' :
          requestUrl.hostname === 'api.quran.com' || requestUrl.pathname.startsWith('/wbw/')
      );
      if (shouldCache) {
        const cache = await caches.open(CACHE);
        await cache.put(event.request, response.clone());
        if (requestUrl.pathname.startsWith('/wbw/')) {
          const audioKeys = (await cache.keys()).filter((key) => new URL(key.url).pathname.startsWith('/wbw/'));
          for (const key of audioKeys.slice(0, Math.max(0, audioKeys.length - 48))) await cache.delete(key);
        }
      }
      return response;
    } catch {
      if (sameOrigin) return (await caches.match('./')) || Response.error();
      return Response.error();
    }
  })());
});
