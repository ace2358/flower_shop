# CLAUDE.md — Flower Shop (Implementation Handover)

> Put this file at the **repo root**. Read it fully before writing code.
> Companion doc: `docs/ARCHITECTURE.md` (why). This file is the *how* and the *order of work*.
> Owner: Manh, also called Bim (sole developer). Family users: Mom (content, flowers, operations), Thắng (business, finance, orders process).
> Target: customer site live and indexed **before Tết 2027 (~6 Feb 2027)**; orders open at the soft launch after Tết (~22 Feb 2027), switched on from the admin.
> Business decisions and the timeline live in the "Flower Planning" Google Sheet, which wins over this file where they differ.

---

## 0. How to work in this repo (rules for Claude)

1. **Work phase by phase** (section 9). Finish a phase's checklist and "done when" before starting the next. Don't jump ahead to UI polish.
2. **Small, reviewable steps.** One concern per commit. Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
3. **Ask before**: adding a new dependency not listed here, changing a collection's slug or field name after it has data, changing URL structure, or touching deployment/secrets.
4. **Never** hard-code secrets, commit `.env`, disable TypeScript strictness, use `any` without a `// reason:` comment, or change a published page slug without adding a redirect.
5. **Keep docs in sync.** If you change architecture, a pattern, or a decision here, update this file / `docs/ARCHITECTURE.md` in the same PR.
6. **Prefer the framework's way.** Use Payload and Next.js built-ins before writing custom infrastructure.
7. **UI is a prototype.** Build clean, accessible, functional layouts with Tailwind + shadcn/ui. Don't spend time on final visual design. It will be redesigned. Keep styling in components so a redesign doesn't touch data/logic.
8. When unsure, leave a `// TODO(manh): …` and list it in the PR description instead of guessing.

---

## 1. Product context

- Family flower shop in **Ho Chi Minh City**. Customers are Vietnamese, mostly on phones over 4G.
- Phase 1 (this handover): **public site** = landing, product catalog, occasion/category pages, blog, district delivery pages, order form, SEO.
- Phase 2 (later): **operations app** (order board, delivery schedule, inventory, customers, reports) in the same codebase.
- Most customers will still message on **Zalo / Messenger / phone**. The site must make that one tap away on every page.
- All customer-facing text is **Vietnamese**. Code, comments, commit messages: English.

---

## 2. Locked decisions

| Area | Decision |
|---|---|
| App shape | **One Next.js app with Payload CMS embedded** (monolith). No separate backend service in Phase 1 |
| Language | TypeScript, `strict: true` |
| Framework | Next.js App Router (version supported by the current Payload 3 template) |
| CMS / backend | Payload 3, started from `create-payload-app -t website` |
| DB | PostgreSQL 16 via `@payloadcms/db-postgres` |
| Styling | Tailwind CSS + shadcn/ui |
| Rich text | Lexical (Payload default) |
| Media storage | Cloudflare R2 via `@payloadcms/storage-s3` (local disk in dev is fine) |
| Validation | `zod` (shared between client form and server action) |
| Payments v1 | VietQR image (bank transfer, manual confirm). payOS later |
| Notifications v1 | Telegram bot to family group. Zalo OA later |
| Package manager | `pnpm` |
| Runtime | Node 20+ (LTS) |
| Infra | Docker Compose (app, postgres, caddy, backup) on one VPS, Cloudflare in front |
| Time zone | `Asia/Ho_Chi_Minh` for all business dates |
| Currency | VND, stored as **integer** (no decimals) |

---

## 3. Repository layout

```
flower-shop/
├─ CLAUDE.md
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ SEO-PLAYBOOK.md          # keyword → page ownership, content rules
│  └─ decisions/               # ADR-001-*.md for any notable change
├─ docker/
│  ├─ Caddyfile
│  └─ backup.sh
├─ docker-compose.yml          # prod/staging
├─ docker-compose.dev.yml      # local Postgres only
├─ Dockerfile                  # multi-stage, Next standalone output
├─ .env.example
├─ src/
│  ├─ app/
│  │  ├─ (frontend)/           # public site routes (UI only, thin)
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx                       # landing
│  │  │  ├─ hoa/[slug]/page.tsx            # category / occasion
│  │  │  ├─ san-pham/[slug]/page.tsx       # product
│  │  │  ├─ blog/page.tsx, blog/[slug]/page.tsx, blog/trang/[n]/page.tsx  # /posts/* 308 → /blog/*
│  │  │  ├─ giao-hoa/[slug]/page.tsx       # delivery area
│  │  │  ├─ dat-hoa/page.tsx               # order form
│  │  │  ├─ dat-hoa/thanh-cong/page.tsx    # order success + VietQR
│  │  │  ├─ not-found.tsx, error.tsx
│  │  │  ├─ sitemap.ts                 # robots.ts lives at src/app/robots.ts (Next requires the app root)
│  │  └─ (payload)/            # admin + API (from template, don't restructure)
│  ├─ payload.config.ts
│  ├─ collections/             # Payload collection configs ONLY (schema, access, hooks wiring)
│  ├─ globals/                 # SiteSettings, Header, Footer
│  ├─ fields/                  # reusable field builders (slug, seo, money, altText…)
│  ├─ blocks/                  # Lexical/layout blocks (config + React component side by side)
│  ├─ access/                  # access-control functions (isAdmin, isEditorOrAdmin, publishedOnly…)
│  ├─ hooks/                   # Payload hooks (revalidate, notify, renameUpload…)
│  ├─ features/                # domain modules: the core of the app
│  │  ├─ catalog/              # products, categories
│  │  │  ├─ catalog.service.ts       # read functions used by pages
│  │  │  ├─ catalog.mapper.ts        # Payload doc → view model
│  │  │  └─ catalog.types.ts
│  │  ├─ content/              # posts, pages, delivery areas
│  │  ├─ orders/
│  │  │  ├─ order.schema.ts          # zod schema (shared client/server)
│  │  │  ├─ order.actions.ts         # 'use server' Server Actions
│  │  │  ├─ order.service.ts         # business logic (create, code gen, totals)
│  │  │  └─ order.types.ts
│  │  ├─ seo/                  # metadata + JSON-LD builders
│  │  ├─ payments/             # PaymentProvider interface + VietQR impl
│  │  └─ notifications/        # Notifier interface + Telegram impl
│  ├─ components/
│  │  ├─ ui/                   # shadcn primitives (generated)
│  │  ├─ layout/               # Header, Footer, ContactBar (Zalo/Call/Messenger)
│  │  └─ shop/                 # ProductCard, ProductGrid, PriceTag, Breadcrumbs…
│  ├─ lib/
│  │  ├─ env.ts                # zod-validated env (single source of truth)
│  │  ├─ payload.ts            # getPayload() singleton helper
│  │  ├─ errors.ts             # AppError hierarchy
│  │  ├─ result.ts             # Result<T, E> helpers
│  │  ├─ logger.ts             # pino
│  │  ├─ money.ts              # formatVND, parse
│  │  ├─ dates.ts              # TZ helpers (Asia/Ho_Chi_Minh)
│  │  ├─ slug.ts               # Vietnamese-aware slugify
│  │  └─ rate-limit.ts
│  └─ proxy.ts                 # Next 16 "proxy" (formerly middleware); logic in lib/proxy-handler.ts
└─ tests/
   ├─ unit/                    # vitest
   └─ e2e/                     # playwright smoke tests
```

**Dependency direction (enforce it):**
```
app/(frontend) routes → features/* (service, actions) → Payload Local API / lib/*
components → props only (view models). Components never call Payload directly.
collections/hooks → may call features/* services (e.g., notifications). Never import from app/.
```

---

## 4. Design patterns

### 4.1 Feature modules (vertical slices)
Each domain lives in `src/features/<name>/` with its own schema, service, mapper, types. Pages are thin: fetch via service → pass view model → render.

### 4.2 Service layer over Payload Local API
Pages and actions never call `payload.find(...)` inline. Wrap reads/writes in services so caching, `draft` handling, and mapping live in one place.

```ts
// features/catalog/catalog.service.ts
import 'server-only'
import { cache } from 'react'
import { getPayloadClient } from '@/lib/payload'
import { toProductView } from './catalog.mapper'

export const getProductBySlug = cache(async (slug: string, { draft = false } = {}) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    draft,
    limit: 1,
    depth: 2,
  })
  const doc = res.docs[0]
  return doc ? toProductView(doc) : null
})
```

### 4.3 Mappers / view models
Payload documents are **not** passed to components. Map to small, stable view models (`ProductView`, `CategoryView`). This decouples UI redesigns and future schema changes.

### 4.4 Ports & adapters for external services
Define an interface in the feature, implement adapters, pick via env. Swapping Telegram → Zalo or VietQR → payOS must not touch callers.

```ts
// features/notifications/notifier.ts
export interface Notifier { notifyNewOrder(order: OrderView): Promise<void> }
// telegram.notifier.ts implements Notifier
// features/notifications/index.ts exports getNotifier() based on env
```
Same for `PaymentProvider { createPaymentInstruction(order): PaymentInstruction }`.

### 4.5 Builders for SEO
`features/seo/` exposes pure functions:
- `buildMetadata(input, defaults): Metadata` with fallbacks (`pageMetadata(input)` in `seo.service.ts` loads the defaults)
- `jsonLd.product(view)`, `jsonLd.florist(settings)`, `jsonLd.breadcrumbs(items)`, `jsonLd.faq(items)`, `jsonLd.article(post)` (typed with `schema-dts`), rendered with `<JsonLd>`
- `paths.ts`: the single map of public URL prefixes (`pathFor('products', slug)`). Canonicals, sitemap, admin preview and revalidation all use it; never hard-code `/san-pham` etc.
Pure + unit-tested. Pages just call them.

### 4.6 Reusable field builders
`src/fields/` exports functions returning Payload field configs so every collection behaves the same:
`slugField({ from: 'name' })`, `moneyField('price')`, `seoTab()`, `publishWindowFields()`, `altTextField()`.

### 4.7 Event-style hooks
Side effects run in Payload hooks, not in pages:
- `afterChange` on content → `revalidatePath` / `revalidateTag`
- `afterChange` on Orders (operation `create`) → `getNotifier().notifyNewOrder()` (fire-and-forget, errors logged, never block the save)
- `beforeOperation` on Media → SEO-friendly filename

---

## 5. Coding patterns & conventions

**General**
- Server Components by default. `'use client'` only for interactive leaves (forms, gallery, mobile menu).
- Mark server-only modules with `import 'server-only'`.
- Path alias `@/` → `src/`.
- Named exports (except Next route files that require default).
- Files: `kebab-case.ts`; React components `PascalCase.tsx`; feature files `name.role.ts` (`order.service.ts`).
- No barrel files that re-export everything (hurts tree-shaking); small `index.ts` per feature is fine.
- Functions over classes, except `AppError` subclasses and adapters where an interface fits.

**Types**
- Use Payload-generated types (`payload-types.ts`, run `pnpm generate:types` after schema changes). Never hand-write duplicates.
- `zod` schemas are the source of truth for external input; infer types with `z.infer`.

**Data**
- Money: integer VND. Format with `formatVND(450000)` → `450.000 ₫`.
- Dates: store UTC; display and compute business rules (cutoffs, delivery slots) in `Asia/Ho_Chi_Minh` via `lib/dates.ts`.
- Phone: normalize to `0xxxxxxxxx` / `+84` consistently in the zod schema.
- Slugs: `lib/slug.ts` removes Vietnamese diacritics and maps `đ→d` ("Bó hồng đỏ" → `bo-hong-do`). Slug locked after first publish.

**Data fetching & caching**
- Read via services wrapped in `react` `cache()` (dedupe per request).
- Pages are static + on-demand revalidation (`generateStaticParams` for known slugs, `revalidatePath` from hooks). Avoid time-based revalidate except as a safety net.
- Draft/preview via Next draft mode + Payload `draft: true` (template already wires this).

**Forms**
- `react-hook-form` + `zodResolver` on the client, the **same** zod schema re-validated in the Server Action.
- Server Actions return a `Result` (see 6.2), never throw to the client.

**Styling**
- Tailwind utility classes, shadcn/ui primitives, design tokens in `tailwind.config` / CSS variables so a redesign is mostly token changes.
- Mobile-first. Tap targets ≥ 44px. Contact bar always reachable.

**Accessibility & SEO in components**
- One `<h1>` per page. Semantic landmarks (`header`, `nav`, `main`, `footer`).
- All images through `next/image` with real `alt`, `sizes`, and priority only for the LCP image.

---

## 6. Error handling

### 6.1 Error types (`lib/errors.ts`)
```ts
export class AppError extends Error {
  constructor(
    public code: 'VALIDATION' | 'NOT_FOUND' | 'RATE_LIMITED' | 'CONFLICT' | 'EXTERNAL' | 'INTERNAL',
    message: string,              // internal, English, for logs
    public userMessage = 'Có lỗi xảy ra, vui lòng thử lại hoặc nhắn Zalo cho shop.',
    public cause?: unknown,
  ) { super(message) }
}
export class NotFoundError extends AppError { /* code NOT_FOUND */ }
export class ValidationError extends AppError { /* carries fieldErrors */ }
export class ExternalServiceError extends AppError { /* Telegram, R2, AI… */ }
```

### 6.2 Result type for actions (`lib/result.ts`)
```ts
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; fieldErrors?: Record<string, string[]> } }
```
Server Action skeleton:
```ts
'use server'
export async function createOrderAction(input: unknown): Promise<Result<{ code: string }>> {
  try {
    await assertRateLimit('order', await getClientIp())
    await verifyTurnstile(input)
    const data = orderSchema.parse(input)            // ZodError → ValidationError
    const order = await orderService.create(data)
    return { ok: true, data: { code: order.code } }
  } catch (e) {
    return toActionError(e)                            // maps AppError/ZodError → safe Vietnamese message, logs the rest
  }
}
```

### 6.3 Rules
- **Pages**: missing data → `notFound()`. Unexpected errors bubble to `error.tsx` (friendly Vietnamese message + Zalo/phone links).
- **Actions**: always return `Result`; never leak stack traces or internal messages to the client.
- **Payload hooks**: validation problems → throw Payload `APIError`/`ValidationError` so the admin shows them. Side-effect failures (notifications) → log and continue; never roll back the order because Telegram failed.
- **External calls**: timeout (e.g. 5s), one retry for idempotent calls, wrap failures in `ExternalServiceError`.
- **Logging**: `pino` JSON logs with `requestId`, `code`, and context. Never log full phone numbers/addresses at info level (mask them).
- Optional later: Sentry (self-host friendly) for error tracking.

---

## 7. Middleware & cross-cutting concerns

**`proxy.ts` (Next 16's name for middleware): keep it thin**
- Staging protection: if `SITE_ENV=staging`, require HTTP Basic Auth for frontend routes and add `X-Robots-Tag: noindex, nofollow`.
- Attach/propagate `x-request-id`.
- Lowercase URL normalization (301) for frontend paths. Trailing slashes use Next's built-in permanent (308) redirect.
- `X-Robots-Tag: noindex, nofollow` on every response unless `SITE_INDEXABLE=true`.
- Do **not** do DB calls in middleware. CMS-managed redirects are handled by the Payload redirects plugin + Next `redirects`.

**`next.config` headers**
- Security headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN` (frontend only; check admin live preview still works).
- CSP: start in report-only, tighten later.
- `images.remotePatterns` for the R2/CDN domain.

**Rate limiting** (`lib/rate-limit.ts`)
- Single instance → in-memory LRU token bucket keyed by IP + action is enough for v1. Interface it so it can move to Postgres/Redis later.
- Apply to: order submit, contact form, AI endpoints.

**Bot protection**: Cloudflare Turnstile on public forms, verified server-side.

**Auth & access (Payload)**
- Roles: `admin` (Manh), `editor` (Mom, Thắng). Access functions in `src/access/`.
- Public can read only `_status: published` docs. Orders: no public read; create only via Server Action (not public REST create).

**Environment** (`lib/env.ts`)
- Validate all env vars with zod at boot; crash early with a clear message.
- Required: `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `SITE_ENV` (`development|staging|production`), `SITE_INDEXABLE`.
- Optional (feature-flagged): `R2_*`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `VIETQR_BANK_BIN`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME`, `STAGING_BASIC_AUTH` (required when `SITE_ENV=staging`), `LOG_LEVEL`.
- Template features: `PREVIEW_SECRET` (draft/live preview), `CRON_SECRET` (jobs endpoint).
- `SITE_INDEXABLE=true` is only allowed with `SITE_ENV=production`. Server code imports `env` from `@/lib/env`; client code reads `process.env.NEXT_PUBLIC_*`.

---

## 8. Data model (Phase 1)

Build with field builders from `src/fields/`. All public content collections: `versions: { drafts: true }`, SEO tab, slug.

- **Products**: name, slug, occasions[] and categories[] are both relations to Categories filtered by type; price (int VND), salePrice?, priceNote?, images[] (Media, ≥1), shortDescription, description (rich text), categories[], occasions[], flowers[] (select/hasMany), colors[], size (S/M/L), isAvailable, isFeatured, availableFrom?, availableTo?, seo
- **Categories**: title (exposed as `name` in view models), slug, type (`occasion | flower-type | style`), intro (rich text), faq[] (question, answer), heroImage, seo
- **Posts**: title, slug, heroImage, excerpt, content, relatedProducts[], categories[], publishedAt, author, seo
- **Pages**: block layout (Hero, ProductGrid, RichText (`content`), FAQ, CTA, Testimonials, plus MediaBlock and Form) for landing/about/policies/campaigns. Link fields can target pages, posts, categories, products and districts
- **DeliveryAreas**: district, slug, fee (int), sameDayCutoff (HH:mm), intro (rich text, unique per district), seo
- **Orders**: private; staff can create/edit in admin (phone/Zalo orders), the website creates via Server Action; totals, snapshots and delivery fee always recomputed by the `prepareOrder` hook. code (`HOA-YYMM-####`), customerName, customerPhone, items[] (product rel, nameSnapshot, priceSnapshot, qty, note), recipientName, recipientPhone, address, deliveryArea rel, deliveryDate, timeSlot, cardMessage, subtotal, deliveryFee, total, paymentMethod (`vietqr | cod`), status (`new | confirmed | paid | delivering | done | cancelled`), internalNote. **Snapshot prices** at order time.
- **Media**: alt (required), caption?, focal point on; image sizes `thumb 320`, `card 640`, `large 1280`, `og 1200x630`; WebP output; images only, ≤ 10 MB; filename rewritten to slug of alt.
- **Users**: name, role (`admin | editor`)
- **Globals**: SiteSettings (shopName, hotline, zaloUrl, messengerUrl, facebookUrl, address, geo, openingHours, bank info for VietQR, defaultOgImage), Header (nav), Footer (links, policies)

---

## 9. Phases (do in order)

### Phase 0 — Project setup
- [x] `pnpm create payload-app@latest -t website` (Postgres), commit untouched baseline
- [x] Remove template pieces not needed (keep Pages, Posts, Media, Categories, Users, Header, Footer, SEO/redirects/form-builder/search plugins); commit
- [x] TS strict, ESLint (next + import order), Prettier, `lint-staged` + `husky` pre-commit
- [x] `lib/env.ts` with zod validation; `.env.example`
- [x] `docker-compose.dev.yml` (Postgres 16 + volume); `pnpm dev` works against it
- [x] Vitest + Playwright installed with one passing sample test each
- [x] GitHub Actions CI: install → lint → typecheck → unit tests → build
- [x] Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`, `generate:types`, `migrate:create`, `migrate`
- **Done when:** fresh clone + `.env` + `docker compose -f docker-compose.dev.yml up -d && pnpm dev` gives working site + `/admin`; CI green.

### Phase 1 — Architecture skeleton & cross-cutting
- [x] Folder structure from section 3 (empty modules with `index.ts` where useful)
- [x] `lib/`: errors, result, logger (pino), money, dates, slug (+ unit tests for slug, money, dates)
- [x] `lib/payload.ts` singleton; `access/` functions; roles on Users
- [x] Middleware: request id, staging basic auth + noindex header, URL normalization
- [x] Security headers in `next.config`
- [x] `error.tsx`, `not-found.tsx` (Vietnamese, with contact links)
- [x] `docs/decisions/ADR-001-monolith-next-payload.md`
- **Done when:** unit tests pass for lib utils; staging mode blocks unauthenticated access locally; errors render friendly pages.

### Phase 2 — Data model
- [x] `src/fields/`: slugField, moneyField, seoTab (SEO plugin), altTextField, publishWindowFields
- [x] Collections: Products, Categories (+type), DeliveryAreas, Orders, Media updates, Posts adjustments
- [x] Globals: SiteSettings, Header, Footer
- [x] Hooks: revalidate on publish, Media filename rewrite, Order code generation (`beforeChange`, create)
- [x] Migrations created and committed; `generate:types`
- [x] Seed script (`pnpm seed`): ~8 products, 5 occasion categories, 3 districts, 2 posts, SiteSettings
- **Done when:** editor role can create/publish a product with images in admin; public sees only published; types regenerate cleanly.

### Phase 3 — SEO foundation
- [x] `features/seo/buildMetadata` with fallbacks (title ≤ 60, description 140–160, canonical, OG/Twitter, `lang="vi"`)
- [x] JSON-LD builders (Florist/LocalBusiness, Product+Offer, BreadcrumbList, FAQPage, BlogPosting) with `schema-dts`, unit-tested
- [x] `sitemap.ts` from DB (products, categories, posts, districts, pages) + image entries
- [x] `robots.ts` (block `/admin`, `/api`, success page; block all when `SITE_INDEXABLE=false`)
- [x] SEO plugin `generateTitle/Description/URL` configured for live Google preview in admin
- **Done when:** each route type outputs correct `<title>`, meta, canonical, OG, and valid JSON-LD (validate with Google Rich Results Test on staging).

### Phase 4 — Public UI (prototype)
- [x] Layout: Header (nav from global), Footer, sticky ContactBar (Zalo, Messenger, Call)
- [x] Components: ProductCard, ProductGrid, PriceTag, Breadcrumbs, FAQ, RichText renderer, Gallery
- [x] Pages: landing (Pages blocks), `/hoa/[slug]`, `/san-pham/[slug]`, `/blog`, `/blog/[slug]`, `/giao-hoa/[slug]`
- [x] Internal linking: product ↔ categories, post → related products, category → related posts
- [x] Draft preview / live preview working for Products and Posts
- **Done when:** all pages render from seeded data, mobile-friendly, Lighthouse mobile SEO ≥ 95 and performance ≥ 85 locally.

### Phase 5 — Order flow
- [ ] `order.schema.ts` (zod, Vietnamese error messages), client form (RHF + zod)
- [ ] `createOrderAction` with rate limit + Turnstile + Result
- [ ] `order.service.create`: price snapshot from DB (never trust client prices), delivery fee from area, total, code
- [ ] PaymentProvider (VietQR image URL builder) + success page with QR, amount, transfer note = order code
- [ ] Notifier (Telegram) on order create; masked logging
- [ ] Playwright e2e: browse → product → order → success page shows QR
- **Done when:** an order appears in admin, Telegram message arrives, success page shows correct VietQR, tampered client price is ignored.

### Phase 6 — Deploy staging
- [ ] Production `Dockerfile` (standalone output, non-root user)
- [ ] `docker-compose.yml`: caddy, app, postgres, backup (nightly `pg_dump` → R2, 14-day retention)
- [ ] Caddyfile with HTTPS; Cloudflare DNS; R2 bucket + public domain
- [ ] GitHub Actions deploy: build image → GHCR → SSH `docker compose pull && up -d`; migrations on start
- [ ] Uptime check; backup **restore test** once
- [ ] Google Rich Results Test on staging for home, a product, a category (FAQ) and a post (Phase 3 "done when")
- **Done when:** `staging.<domain>` live behind basic auth + noindex; family can log into `/admin` and add real content.

### Phase 7 — Content tooling & go-live
- [ ] AI assist buttons in admin (custom field components): draft description, suggest meta, suggest alt (Claude Haiku via `features/ai`, rate-limited, output is a draft only)
- [ ] Google Search Console + sitemap submission, Google Business Profile link
- [ ] Production env: `SITE_INDEXABLE=true`, real domain
- [ ] Tết collection + landing page (scheduled publish)
- **Done when:** production indexed, first real orders flow end-to-end.

### Phase 8 — After Tết (not now)
- SEO score sidebar (`yoastseo` + `cheerio` + Vietnamese rules + AI "suggest fixes")
- Lighthouse CI on staging
- payOS auto-confirm, Zalo OA notifications
- Operations app (order board, delivery schedule, inventory, customers, reports); evaluate separate .NET API only if ops complexity justifies it

---

## 10. Testing strategy

- **Unit (Vitest)**: lib utils (slug, money, dates, result mapping), SEO builders, order service pricing logic, schema validation.
- **Integration**: order service against a test Postgres (docker) where practical.
- **E2E (Playwright)**: smoke paths: home loads, product page has JSON-LD, order happy path, 404 page.
- Run unit tests in CI on every push; e2e on PRs to `main` (or nightly) once staging exists.

---

## 11. Commands (target)

```bash
docker compose -f docker-compose.dev.yml up -d   # local Postgres
pnpm dev                                          # site + /admin
pnpm generate:types                               # after schema changes
pnpm migrate:create && pnpm migrate               # DB migrations
pnpm seed                                         # sample data (idempotent; refuses production)
pnpm lint && pnpm typecheck && pnpm test          # unit tests, no DB
pnpm test:int                                     # Payload Local API against .env DB
pnpm test:e2e
```

---

## 12. Definition of done (every PR)

- [ ] Lint, typecheck, tests pass; build succeeds
- [ ] New env vars added to `lib/env.ts` and `.env.example`
- [ ] Schema changes have a migration + regenerated types
- [ ] User-facing text in Vietnamese; errors friendly; no internals leaked
- [ ] Pages: correct metadata + JSON-LD; images have alt
- [ ] Docs updated if a pattern or decision changed

---

## 13. Open questions (ask Manh, don't assume)

- Shop name + domain (`.vn` / `.com.vn` / free `biz.vn` if registered as hộ kinh doanh)
- ~~Hosting~~: decided 2026-12-21, AZDIGI Pro VPS Platinum-2 (2 vCPU / 2 GB, HCM), 3-month term first
- Soft launch date (orders open after Tết, ~22 Feb 2027)
- COD allowed or prepaid only
- Real delivery districts + fees + same-day cutoff
- Bank details for VietQR
- GA4 vs self-hosted Umami
