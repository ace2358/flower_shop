# ADR-001: One Next.js app with Payload CMS embedded

- **Status:** Accepted
- **Date:** 2026-12-15
- **Deciders:** Manh

## Context

A family flower shop in Ho Chi Minh City needs a public site (catalog, blog, district
delivery pages, order form, SEO) live before Tết 2027, built and run by one developer.
Two non-technical family members must be able to edit products, posts and orders.
Later (Phase 2 of the product) an operations app for orders, delivery and inventory
will be added.

Constraints:

- One developer, about seven weeks to launch.
- One small VPS behind Cloudflare; low running cost.
- Strong SEO matters more than anything else on the public site.
- Content editors need drafts, preview and scheduled publishing.

## Decision

Build a single Next.js (App Router) application with Payload 3 embedded, started from
the official Payload website template, backed by PostgreSQL 16, and deployed as one
Docker image with Postgres, Caddy and a backup job via Docker Compose.

- Payload provides the admin UI, auth, access control, drafts/versions, live preview,
  the Local API and migrations.
- Public pages are React Server Components that read through feature services over the
  Payload Local API (no HTTP hop), statically rendered and revalidated on publish.
- Domain logic lives in `src/features/*` (service, mapper, schema, types) so pages stay
  thin and a later UI redesign does not touch data code.
- External services (payments, notifications) sit behind small interfaces (ports and
  adapters) so VietQR → payOS or Telegram → Zalo OA swaps don't touch callers.

## Alternatives considered

1. **Separate headless CMS + Next.js frontend** (e.g. Payload or Strapi as its own
   service). Two deployables, a network hop for every read, duplicated auth and types.
   More moving parts than one developer needs.
2. **Separate .NET/Node API + Next.js frontend.** Most flexible for a future operations
   app, but means building admin, auth, drafts and media handling by hand. Too slow for
   the Tết deadline. Revisit only if operations complexity outgrows Payload (Phase 8).
3. **Hosted e-commerce (Shopify, Haravan, Sapo).** Fast to start, but weak control over
   Vietnamese SEO pages (district/occasion landing pages, JSON-LD), monthly fees, and no
   path to the custom operations app.

## Consequences

Positive:

- One repo, one build, one deploy; shared TypeScript types generated from the schema.
- Local API reads are fast and type-safe; no API layer to maintain for the public site.
- Admin, drafts, preview and roles come for free.

Negative / risks:

- Payload and Next.js upgrades are coupled; follow the versions the Payload template
  supports.
- The admin and the public site share one process; a heavy admin task can affect site
  latency. Acceptable at this traffic level; Cloudflare caching absorbs public reads.
- The business layer is tied to Payload collections. Mitigated by keeping Payload calls
  inside `features/*` services and mapping docs to view models.
