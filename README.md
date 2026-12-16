# GrünCheck

**A lead-generation platform for homeowners in Germany comparing solar panels, heat pumps and energy consulting, with an API integration that hands qualified leads to the partner network Aroundhome.**

Live site: [grüncheck.de](https://www.xn--grncheck-75a.de)

Built as client work for GrünCheck, a small operator from Nuremberg. Designed, implemented and deployed by [Abdullah Kassim](https://www.linkedin.com/in/abdullahokassim/).

## What it does

- **Savings calculator** (`/rechner`): estimates the yearly benefit of a solar system or heat pump from four multiple-choice steps, without asking for any contact data first.
- **Three multi-step request forms** (solar, heat pump, energy consulting): collect building details and contact data, validate them on the server and store them in Supabase.
- **Partner integration with Aroundhome**: maps each lead onto Aroundhome's question catalogue and delivers it, with recorded consent, to their inquiries API through a daily cron job.

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs-assets/architecture-dark.svg" />
  <img src="docs-assets/architecture-light.svg" alt="Architecture: the homeowner fills in React forms, which post to Astro API routes on Vercel. The routes store the lead in Supabase, report new leads to Google Analytics 4 and hand them to the lead dispatcher. A daily Vercel Cron job also triggers the dispatcher, which claims leads in Supabase and sends them to the Aroundhome API when delivery is enabled." width="900" />
</picture>

Diagram created with [Archify](https://github.com/tt-a1i/archify) from the source code at commit `4de8ac5`.

## Engineering highlights

- **Safe delivery to a third party.** Each lead is claimed with an attempt token before it is sent, so a lead is never delivered twice, even if two cron runs overlap. Results (`submitted`, `rejected`, `retry_pending`, `failed`) are written back to the database.
- **Several independent switches before live traffic.** Sending needs an enabled flag, a confirmed contract flag, an explicit live approval and a pilot limit in the database. A test mode keeps real form leads out of test runs.
- **Locked-down data path.** Only the documented Aroundhome endpoint is allowed and redirects are refused, so personal data cannot leak to another host through a misconfiguration. The Supabase service key and all secrets stay on the server.
- **Cron protection.** The dispatch route checks a bearer secret with a constant-time comparison and stops starting new deliveries before the function time limit.
- **Tests.** 72 Vitest test cases cover validation, payload mapping, the HTTP client, the dispatch logic and the database adapter (against an in-memory Postgres via PGlite).

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Astro 7 (server output) with React 19 islands |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Database | Supabase (Postgres, row level security) |
| Hosting | Vercel (region `fra1`, Vercel Cron) |
| Tests | Vitest, happy-dom, PGlite |

## Project structure

```
src/
├── components/astro/   static components
├── components/react/   forms, calculator, navigation
├── lib/                validation, storage, tracking
│   └── aroundhome/     mapping, client, dispatch, store
└── pages/
    └── api/            form endpoints and the cron dispatch route
supabase/migrations/    database schema
tests/                  Vitest suites
```

## Run it locally

Requires Node.js 22.12 or newer.

```sh
npm install
cp .env.example .env   # fill in your own values, .env is never committed
npm run dev            # http://localhost:4321
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build (no type check) |
| `npm run check` | Type check |
| `npm test` | Tests |

The site content is in German, as the product serves the German market. Development rules are in [CLAUDE.md](CLAUDE.md); product and design notes are in [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md).

---

## Deutsch

Vergleichsportal für Solaranlagen, Wärmepumpen und Energieberatung. Astro mit React Islands, Tailwind CSS v4, TypeScript, Supabase, Hosting auf Vercel. Einrichtung und Befehle wie oben beschrieben.

© GrünCheck. All rights reserved. The code is published for viewing only.
