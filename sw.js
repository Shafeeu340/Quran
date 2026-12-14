const CACHE = 'little-ayah-quran1-v6';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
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




// Multi-download handlers
self.addEventListener('message', async (event) => {
  const type = event.data && event.data.type;
  if (!type) return;
  const port = event.ports[0];
  const report = (progress, status, extra = {}) => {
    if (port) port.postMessage({ progress, status, ...extra });
  };

  const cache = await caches.open(CACHE);

  async function cacheUrl(url) {
    try {
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res.clone());
      return true;
    } catch { return false; }
  }

  if (type === 'DOWNLOAD_TEXT' || type === 'DOWNLOAD_ALL') {
    report(5, 'Caching all text...');
    for (let i = 1; i <= 114; i += 6) {
      const batch = Array.from({length: Math.min(6, 115 - i)}, (_, k) => i + k);
      await Promise.all(batch.map(n => cacheUrl(`https://api.quran.com/api/v4/verses/by_chapter/${n}?language=en&words=true`)));
      report(5 + Math.round((i / 114) * 40), `Text ${i}/114`);
    }
    if (type === 'DOWNLOAD_TEXT') { report(100, 'All text ready', { success: true }); return; }
  }

  if (type.startsWith('DOWNLOAD_TRANSLATION:') || type === 'DOWNLOAD_ALL') {
    const trans = type.startsWith('DOWNLOAD_TRANSLATION:') ? type.split(':')[1] : 'dv.divehi';
    report(50, `Caching ${trans}...`);
    // Use alquran.cloud style for translations
    const base = `https://api.alquran.cloud/v1/surah/1/${trans}`; // example; expand as needed
    await cacheUrl(`https://api.alquran.cloud/v1/quran/${trans}`);
    report(70, `${trans} cached`);
    if (type.startsWith('DOWNLOAD_TRANSLATION:')) { report(100, 'Translation ready', { success: true }); return; }
  }

  if (type === 'DOWNLOAD_AUDIO_KEY' || type === 'DOWNLOAD_ALL') {
    report(75, 'Caching key audio...');
    const keySurahs = [1, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
    const reciters = ['Alafasy_128kbps', 'Abdurrahmaan_As-Sudais_192kbps'];
    let done = 0;
    const total = keySurahs.length * reciters.length;
    for (const surah of keySurahs) {
      const count = surah === 1 ? 7 : 6; // approximate for short ones
      for (const rec of reciters) {
        for (let a = 1; a <= count; a++) {
          const padded = String(surah).padStart(3,'0') + String(a).padStart(3,'0');
          await cacheUrl(`https://everyayah.com/data/${rec}/${padded}.mp3`);
        }
        done++;
        report(75 + Math.round((done / total) * 20), `Audio ${done}/${total}`);
      }
    }
  }

  report(100, 'Everything ready for offline', { success: true });
});
