# Flower shop

Website and CMS for a family flower shop in Ho Chi Minh City: product catalog,
occasion pages, blog, district delivery pages, order form and SEO. One Next.js app with
Payload 3 embedded, PostgreSQL 16, Tailwind + shadcn/ui.

**Read [CLAUDE.md](./CLAUDE.md) first.** It holds the architecture, conventions and the
phase-by-phase plan. Decisions are recorded in [docs/decisions](./docs/decisions).

## Requirements

- Node 22 (see `.nvmrc`) and pnpm 10 (`corepack enable`)
- Docker (for the local Postgres)

## Getting started

```bash
cp .env.example .env              # then set PAYLOAD_SECRET (openssl rand -hex 32)
docker compose -f docker-compose.dev.yml up -d
pnpm install
pnpm migrate && pnpm seed         # schema + sample shop data (editor@example.com / editor-dev-password)
pnpm dev                          # http://localhost:3000 and http://localhost:3000/admin
```

On a fresh database, `/admin` asks you to create the first user, who becomes `admin`.
In development Payload pushes schema changes automatically. Create a migration for every
schema change before opening a PR (`pnpm migrate:create <name>`).

## Commands

| Command                   | What it does                                         |
| ------------------------- | ---------------------------------------------------- |
| `pnpm dev`                | Site + admin with hot reload                         |
| `pnpm build` / `start`    | Production build / server                            |
| `pnpm lint` / `lint:fix`  | ESLint (Next rules + import order)                   |
| `pnpm format`             | Prettier                                             |
| `pnpm typecheck`          | `tsc --noEmit`                                       |
| `pnpm test`               | Unit tests (Vitest, no database)                     |
| `pnpm test:int`           | Integration tests against the database in `.env`     |
| `pnpm test:e2e`           | Playwright smoke tests (starts `pnpm dev` if needed) |
| `pnpm generate:types`     | Regenerate `src/payload-types.ts` after schema edits |
| `pnpm migrate:create <n>` | Create a migration from schema changes               |
| `pnpm migrate`            | Run pending migrations                               |

A pre-commit hook runs ESLint and Prettier on staged files. CI runs lint, typecheck,
unit tests, migrations and a production build on every PR.

## Environment

All variables are validated at boot by `src/lib/env.ts`; the app refuses to start with
a clear message if one is missing or invalid. See `.env.example` for the full list.
