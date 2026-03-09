# Mike's Daily Digest

A monorepo for Mike's Daily Digest — an AI-powered news digest app delivering balanced, in-depth coverage across geopolitical, US-politics, and tech-economy pillars.

## Structure

```
daily-digest/
├── apps/
│   ├── web/        # Next.js 15 App Router + TypeScript + Tailwind + shadcn/ui
│   └── mobile/     # Expo SDK (blank-typescript) + NativeWind
└── packages/
    └── lib/        # Shared service layer: types, AI prompts, news utilities
```

## Getting Started

Install dependencies from the root:

```bash
npm install
```

Run all apps in dev mode:

```bash
npm run dev
```

Or run a specific app:

```bash
cd apps/web && npm run dev
cd apps/mobile && npm run start
```

## Packages

### `@daily-digest/lib`

Shared TypeScript library consumed by both `web` and `mobile`. Contains:

- **`src/types/`** — Core domain types: `Story`, `Pillar`, `DigestResult`, `RawArticle`, etc.
- **`src/ai/`** — Anthropic client factory, model IDs, and all prompt templates (bullets, summary, perspectives, historical comparison, scenario planning, philosophical quote).
- **`src/news/`** — Domain authority scoring, string similarity/deduplication logic, candidate scoring, RSS feed URLs per pillar.

## Environment Variables

Copy `.env.example` to `.env.local` in `apps/web/` and fill in:

```
ANTHROPIC_API_KEY=   # Required for AI generation
NEWS_API_KEY=        # NewsAPI.org key for supplemental feeds
NEXT_PUBLIC_APP_URL= # e.g. http://localhost:3000
```

## Tech Stack

| Layer | Technology |
|---|---|
| Web | Next.js 15, React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| Mobile | Expo SDK, React Native, NativeWind |
| AI | Anthropic Claude (Haiku + Sonnet) via `@anthropic-ai/sdk` |
| Monorepo | npm workspaces + Turborepo |
| Shared | `@daily-digest/lib` (TypeScript, no build step) |
