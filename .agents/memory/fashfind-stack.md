---
name: FashFind stack architecture
description: Key decisions for the FashFind MVP — api-server port, DB schema, Vite proxy, seed script location
---

# FashFind MVP Stack

## Architecture
- `artifacts/fashfind` — React Vite SPA (plain, no TanStack Router), port assigned by Replit (~21420)
- `artifacts/api-server` — Express 5 + Drizzle ORM + PostgreSQL, runs on port **8080**
- `lib/db` — Drizzle schema + push script (`pnpm run push-force`)
- `scripts/seed.ts` — seed with `pnpm --filter @workspace/scripts run seed`

## Critical env var
`API_SERVER_PORT=8080` must be set (shared env) so fashfind's Vite proxy targets the correct port.
The Vite proxy in `artifacts/fashfind/vite.config.ts` reads `process.env.API_SERVER_PORT ?? "3001"`.

**Why:** The api-server's PORT is dynamically assigned by Replit but consistently ends up as 8080. Without this var, the Vite proxy defaults to 3001 and the frontend can't reach the API.

## DB schema tables
companies, trend_topics, external_signals, context_signals, sales_events, insights, reports
All in `lib/db/src/schema/`. Push with `cd lib/db && pnpm run push-force`.

## AI insight generation
`artifacts/api-server/src/lib/ai/generateInsight.ts` — checks for `OPENAI_API_KEY`, falls back to local template if absent. Output validated with Zod schema in `src/lib/schemas/insightSchema.ts`.

## Integrations
- Open-Meteo: free, no key, fetches real weather data for BR regions
- IBGE: uses static 2023 population estimates (no auth needed for basic data)
- Mercado Livre: public search API (`api.mercadolibre.com/sites/MLB/search`), no key

## Frontend routing
Simple useState-based routing in `App.tsx` (no router library). Pages: dashboard, trends, insights, insight-detail, upload, reports.
