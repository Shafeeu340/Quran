# Little Ayah

A local-first Quran learning app for children and their parents. Progress and settings stay in this browser; no account or database is used.

## Run in Replit

- Open the app preview. The web workflow starts the app automatically.
- The first launch needs an internet connection to load the 114-surah index and Quran text.
- The app shows a one-time install prompt. On Android/desktop browsers, use **Install app** when offered. On iPhone or iPad, open the site in Safari, tap **Share**, then choose **Add to Home Screen**.
- For install testing, publish the app and open its secure URL. Browser install prompts do not appear in every development preview.
- The service worker is enabled in production builds. It keeps the app shell, fetched Quran text, and recently played word recitations available for offline use. Full-ayah audio streams from EveryAyah and is not cached.

## Content and audio

- The home screen loads all 114 surahs from the public Quran.com API. Selecting a surah loads its Arabic text, English meaning, and word audio metadata.
- The English translation uses Quran.com's Saheeh International translation (translation ID 20).
- Word recitation audio streams from Quran.com's audio CDN. Full-ayah and full-surah recitation use Mishary Alafasy's EveryAyah 128 kbps files.
- The app labels its audio controls as ayah-by-ayah or word-by-word; it does not claim word timing synchronized to full-ayah audio.

## Add or adjust content

The `src/data/quran-api.ts` module is the adapter for surah metadata, ayah text, word audio URLs, and the local response cache. Keep the API fields and word ordering intact when changing data sources.

`src/data/surahs.ts` contains a small offline fallback for Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas, and Al-Kawthar. Add fallback ayahs there if you want those surahs to remain readable before the app has fetched them once. The complete surah list and remaining content load from Quran.com.

If you replace a reciter, update `everyAyahUrl` in `src/App.tsx` and verify the provider's file naming, audio availability, and usage terms. Word recitation uses the `audio_url` returned by Quran.com.

## Main files

- `src/App.tsx` — home, reader, playback, parent settings, language, and progress garden.
- `src/data/quran-api.ts` — public Quran API adapter and browser cache.
- `src/data/surahs.ts` — five short-surah fallback entries.
- `src/hooks/use-progress.ts` — local progress persistence.
- `public/manifest.webmanifest` — installable app metadata.
- `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, and `apple-touch-icon.png` — Android, maskable, and Apple install icons.
- `public/sw.js` — offline shell, Quran response, and recent word-audio caching.
