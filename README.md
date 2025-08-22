This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Quick Start (recommended)

1) Copy `.env.local.example` to `.env.local` and set your key:

```bash
FRED_API_KEY=your_fred_api_key_here
```

2) Install deps and run the app:

```bash
npm install
npm run dev
```

3) If the dev server hangs, run without Turbopack:

```bash
npx next dev
```

Key files to know:

- `app/api/fred/route.ts` – API route that fetches FRED indicators (GET and POST)
- `hooks/useFredData.ts` – client hook for batched indicator fetch + caching
- `components/dashboard-tabs.tsx` – tabs + period selector UI
- `components/sidebar.tsx` – sticky, scrollable sidebar
- `app/page.tsx` – main layout and content

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

---

# FRED Economic Dashboard – Project Guide

## Overview

A Next.js dashboard that visualizes key U.S. economic indicators from the Federal Reserve Economic Data (FRED) API. It features a responsive layout with a sticky sidebar, tabbed charts, period selector, and robust loading/error states.

## Environment Variables

Create `./.env.local` and set:

```bash
FRED_API_KEY=your_fred_api_key_here
```

This key is required by the API route. If missing, the backend returns `500` with an explanatory error.

## API Endpoints

All endpoints live in `app/api/fred/route.ts`.

### GET /api/fred

Query params:

- `series` – one of:
  - `gdp`, `unemployment`, `inflation`, `fedFunds`, `treasury10Year`, `treasury3Month`, `treasury2Year`, `treasury30Year`, `housingStarts`, `retailSales`, `industrialProduction`, `consumerSentiment`, `pce`, `mortgageRate`, `initialClaims`, `dxy`, `eurusd`
- `period` – `1m | 3m | 6m | 1y | all` (default `1y`)

Behavior:

- For `period !== all`, the route sets `observation_start` (and end) to bound the range.
- For `period = all`, it omits start/end to fetch full historical range from FRED.

Response shape:

```json
{
  "series": "UNRATE",
  "data": [{ "date": "2024-01-01", "value": 3.9 }],
  "latest": 3.9,
  "percentageChange": -0.1
}
```

### POST /api/fred

Batch fetch multiple indicators in parallel.

Body:

```json
{
  "indicators": ["gdp", "unemployment", "inflation"],
  "period": "1y"
}
```

Behavior:

- Same period semantics as GET (omit bounds for `all`).
- For inflation-related indices (`inflation`, `cpi`, `pce`), returns Year-over-Year rates derived from the index series.
- Includes simple server-side caching for 5 minutes per unique request key.

Response shape:

```json
{
  "results": [
    {
      "indicator": "unemployment",
      "series": "UNRATE",
      "data": [{ "date": "2024-01-01", "value": 3.9 }],
      "latest": 3.9,
      "percentageChange": -0.1
    }
  ]
}
```

## Client Usage (`useFredData`)

The hook in `hooks/useFredData.ts` batches indicators via POST and caches results (in-memory + persistent):

```tsx
import { useFredData } from "@/hooks/useFredData";

const { data, loading, error, refetch } = useFredData({
  indicators: ["unemployment", "inflation", "treasury10Year"],
  period: "1y",
});
```

## Caching

- Server-side: a simple Map cache per `indicators+period` with a 5-minute TTL in `POST` responses.
- Client-side: in-memory and persistent caches keyed by indicators and period inside `useFredData`.

## Development Notes

- The default dev script uses Turbopack: `npm run dev`.
- If you encounter dev-server hangs or odd HMR behavior, run without Turbopack:

```bash
npx next dev
```

### Tailwind CSS v4 (Troubleshooting)

- Ensure your global stylesheet (e.g., `app/globals.css`) starts with `@import "tailwindcss";`.
- With Tailwind v4, configuration is simplified. Avoid custom PostCSS setup unless necessary.

## Deployment (Vercel)

1) Push the repo to GitHub.
2) Create a new Vercel project and import the repo.
3) In Vercel Project Settings → Environment Variables, set `FRED_API_KEY`.
4) Deploy. The Next.js build command is `next build` and start command is `next start` by default.

## Test Plan (Endpoints)

Run the server locally, then use the following:

```bash
# GET: unemployment, last 1y
curl "http://localhost:3000/api/fred?series=unemployment&period=1y"

# GET: 10Y treasury, full history
curl "http://localhost:3000/api/fred?series=treasury10Year&period=all"

# POST: batch indicators
curl -X POST http://localhost:3000/api/fred \
  -H "Content-Type: application/json" \
  -d '{"indicators":["unemployment","inflation","treasury10Year"],"period":"1y"}'

# POST: inflation (YoY from CPI index)
curl -X POST http://localhost:3000/api/fred \
  -H "Content-Type: application/json" \
  -d '{"indicators":["inflation"],"period":"all"}'
```

Expected:

- `500` if `FRED_API_KEY` is not set.
- JSON with `data`, `latest`, and `percentageChange` when successful.

## Automated API Tests (Puppeteer)

- Ensure the app is running locally (`npm run dev`).
- Run the test suite in another terminal:

```bash
npm run test:api
# Optionally override base URL
# Windows (PowerShell)
$env:BASE_URL = "http://localhost:3000"; npm run test:api
# macOS/Linux
BASE_URL=http://localhost:3000 npm run test:api
```

The suite validates:
- GET unemployment 1y
- GET 10Y treasury (period=all)
- GET invalid series -> 400
- POST batch (unemployment, inflation YoY, treasury10Year)
- Period semantics: `all` has at least as many points as `1y`

If `FRED_API_KEY` is missing, tests skip gracefully with a warning.

## UI/UX Notes

- Sidebar is sticky (`h-[100dvh]`) with internal scroll to avoid empty space.
- Period selector is compact, non-full-width, and mobile-friendly.
- Main content uses unified page scroll (avoids nested scroll on mobile).
