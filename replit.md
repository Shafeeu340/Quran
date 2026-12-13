# Little Ayah

A gentle Quran learning PWA for children and parents, with a 114-surah browser, recitation practice, a private progress garden, and offline support for content already fetched.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/little-ayah/` — the Little Ayah web app
- `artifacts/little-ayah/src/data/quran-api.ts` — Quran.com text/metadata and word-audio adapter
- `artifacts/little-ayah/src/data/surahs.ts` — short-surah offline fallback
- `artifacts/little-ayah/src/hooks/use-progress.ts` — local progress and settings
- `artifacts/little-ayah/public/` — PWA manifest, icon, and service worker

## Architecture decisions

- Progress is stored in the visitor's browser; the app has no accounts or server-side progress.
- Quran text and translations load from the public Quran.com API; word audio uses Quran.com audio, and full-ayah recitation streams from EveryAyah.
- The service worker caches the app shell, Quran responses, and a limited number of word recitations. Full-ayah recitation remains streamed.

## Product

- Children can browse all 114 surahs, read English meanings, tap words for audio, and play a full ayah or surah.
- Parents can switch interface language, adjust volume and theme, and reset local progress behind a hold-to-open gate.
- Practice grows a local garden and saves the last reading position on the device.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The full Quran catalog and recitation audio require an internet connection the first time they load.
- The service worker registers only in production; use a published secure URL to test installability and offline behavior.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
