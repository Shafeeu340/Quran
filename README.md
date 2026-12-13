# Little Ayah

A mobile-first Quran learning PWA for children and parents. Progress is stored in the visitor's browser. Quran text and translations load from the public Quran.com API; word and ayah recitation audio stream from public audio sources.

## Upload to GitHub

1. Extract this ZIP on your computer.
2. Create a new repository on GitHub.
3. Upload the extracted files and folders (not the ZIP file itself), then commit them.

This archive contains the complete Replit pnpm workspace because the Little Ayah app uses shared workspace packages. It excludes dependency folders, build output, local caches, uploaded assets, and environment files.

## Run Little Ayah locally

Install Node.js and pnpm, then run from the extracted project root:

```sh
pnpm install
PORT=21884 BASE_PATH=/ pnpm --filter @workspace/little-ayah run dev
```

To make a production build:

```sh
PORT=21884 BASE_PATH=/ pnpm --filter @workspace/little-ayah run build
```

Open the development URL printed by Vite. The app needs internet access to fetch the full surah catalog, Quran text, and streamed audio. Install prompts and offline service-worker behavior are intended for a secure published URL; development previews may show instructions instead of the browser's native prompt.

## Source locations

- `artifacts/little-ayah/` — the app, PWA manifest/icons, service worker, and app README.
- `lib/` — shared workspace packages required by the pnpm workspace.
- `artifacts/api-server/` and `artifacts/mockup-sandbox/` — workspace starter artifacts kept intact for reproducible installs.

No API keys or secrets are required for the app.
