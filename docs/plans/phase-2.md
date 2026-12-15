# Phase 2: Data model

Status: **Approved 2026-12-15, implemented.** Deviations during implementation:
- Orders: staff (editor/admin) can create orders in the admin for phone/Zalo orders; the
  public still can't. Snapshots, delivery fee and totals are recomputed by a hook.
- Order-code collision retry moves to the Phase 5 order service (the unique index guards it).
- Posts keep the template revalidation hook until Phase 4 moves blog routes to `/blog`.
- `lib/phone.ts` (VN phone normalisation) added early because Orders use it.

## Scope

From CLAUDE.md §9:

- `src/fields/`: `slugField`, `moneyField`, `seoTab`, `altTextField`, `publishWindowFields`
- Collections: **Products**, **Categories** (+ `type`), **DeliveryAreas**, **Orders**,
  Media updates, Posts adjustments
- Globals: **SiteSettings**, Header, Footer
- Hooks: revalidate on publish, Media filename rewrite, Order code generation
- Migrations committed; `generate:types`
- `pnpm seed`: ~8 products, 5 occasion categories, 3 districts, 2 posts, SiteSettings

**Out of scope (later phases):** Pages layout blocks (Hero, ProductGrid, FAQ, Testimonials)
→ Phase 4 landing; any frontend routes or components → Phase 4; order form/action/pricing
→ Phase 5; R2 storage adapter → Phase 6; SEO plugin `generateTitle/Description/URL` →
Phase 3 (only the fields are added now).

**Done when:** an editor can create and publish a product with images in `/admin`; the
public (no login) sees only published docs; `pnpm generate:types` runs clean.

## Depends on / open questions

Seeding uses placeholders for all of these; the schema doesn't block on them.

| # | Question | Who | Used for |
|---|---|---|---|
| 1 | Real delivery districts, fees, same-day cutoff (§13) | Manh | DeliveryAreas seed |
| 2 | Shop name, hotline, Zalo/Messenger/Facebook URLs, address, opening hours | Manh | SiteSettings seed |
| 3 | Bank BIN / account no. / name for VietQR (§13) | Manh | SiteSettings (left empty) |
| 4 | COD allowed? (§13) | Manh | `paymentMethod` keeps `cod`; Phase 5 can hide it |
| 5 | Flower list and colour list for filters | Mom | `flowers[]`, `colors[]` select options |
| 6 | Delivery time slots | Manh | `timeSlot` options. Proposed: 08–10, 10–12, 12–14, 14–16, 16–18, 18–20 |
| 7 | Vietnamese admin UI (`@payloadcms/translations`) | Manh | Asked earlier; family admin usability |

## Design

### Field builders (`src/fields/`)

| Builder | What it returns |
|---|---|
| `slugField({ from })` | Wraps Payload's built-in `slugField` with `slugify` from `lib/slug` (diacritics, `đ→d`). Read-only in admin once the doc has been published; a `beforeChange` guard rejects slug changes on published docs unless a redirect exists (CLAUDE.md §0.4). |
| `moneyField(name, opts)` | `number`, integer, `min: 0`, validate with `isVND`; admin description shows `formatVND` preview. |
| `seoTab()` | Tab with SEO plugin fields (`OverviewField`, `MetaTitleField`, `MetaDescriptionField`, `MetaImageField`, `PreviewField`), same as Posts/Pages today. |
| `altTextField()` | Required `alt` text with a Vietnamese description ("Mô tả ảnh cho người khiếm thị và Google"). |
| `publishWindowFields()` | `availableFrom?`, `availableTo?` dates (sidebar), validation `from ≤ to`. Used for seasonal/Tết products. |

### Collections

All public content: `versions: { drafts: true }` (autosave for live preview), `read:
publishedOnly`, writes `isEditorOrAdmin`, `delete: isEditorOrAdmin`. Admin labels in
Vietnamese only if the admin translation is approved (Q7); otherwise English.

**Products** (`products`, new)
- `name` (req), `slug` (from name), `price` money (req), `salePrice?` money (< price),
  `priceNote?` text ("Giá theo mùa"), `images` upload hasMany → media (min 1),
  `shortDescription` textarea (≤ 160), `description` richText.
- `occasions` rel → categories, `filterOptions: type = occasion`, hasMany.
- `categories` rel → categories, `filterOptions: type in (flower-type, style)`, hasMany.
- `flowers` select hasMany, `colors` select hasMany (options from Q5), `size` select S/M/L.
- `isAvailable` checkbox (default true), `isFeatured` checkbox, `publishWindowFields()`.
- `seoTab()`. `defaultPopulate`: name, slug, price, salePrice, images (first), isAvailable.
- Indexes: `slug` unique (from builder), `isFeatured`, `isAvailable`.

**Categories** (existing, extended)
- Keep the existing `title` field name (template code and the search plugin already use
  it; the view model exposes it as `name`). Add `type` select `occasion | flower-type |
  style` (req, indexed), `intro` richText, `faq` array (`question`, `answer` textarea),
  `heroImage` upload, `seoTab()`, drafts. Read changes from `anyone` → `publishedOnly`.
- Remove the **nested-docs plugin**: URLs are flat (`/hoa/[slug]`), and spec has no
  parent categories.

**DeliveryAreas** (`delivery-areas`, new)
- `district` (req, e.g. "Quận 1"), `slug` (from district), `fee` money (req),
  `sameDayCutoff` text `HH:mm` validated (default `14:00`), `intro` richText (unique copy
  per district for SEO), `isActive` checkbox, `seoTab()`, drafts.

**Orders** (`orders`, new, **not public**)
- `code` text unique, read-only in admin, generated (see hooks).
- Customer: `customerName`, `customerPhone`. Recipient: `recipientName`,
  `recipientPhone`, `address`, `deliveryArea` rel, `deliveryDate` date (day only),
  `timeSlot` select, `cardMessage` textarea.
- `items` array: `product` rel, `nameSnapshot`, `priceSnapshot` money, `qty` int ≥ 1, `note`.
- `subtotal`, `deliveryFee`, `total` money (read-only in admin; computed in Phase 5).
- `paymentMethod` select `vietqr | cod`; `status` select `new | confirmed | paid |
  delivering | done | cancelled` (default `new`, indexed); `internalNote` textarea.
- Access: `create: () => false` (only the Phase 5 Server Action, via Local API with
  `overrideAccess`), `read/update: isEditorOrAdmin`, `delete: isAdmin`. No drafts.
- Admin: list columns code, customerName, deliveryDate, timeSlot, status, total; default
  sort `-createdAt`; group "Bán hàng".

**Media** (existing, updated)
- `alt` required via `altTextField()`. Image sizes per §8: `thumb 320`, `card 640`,
  `large 1280`, `og 1200×630` (crop centre), all WebP (`formatOptions: { format: 'webp',
  options: { quality: 80 } }`). Template components only read `url`/`sizes.og`, so dropping
  `square/small/medium/xlarge` is safe; verified by build + e2e.
- MIME types limited to images; max upload size 10 MB.

**Posts** (existing, adjusted)
- Add `excerpt` textarea (≤ 160), `relatedProducts` rel → products hasMany. Keep
  `authors`, `categories`, `publishedAt`, SEO. `relatedPosts` stays.

**Pages**: unchanged in Phase 2.

### Globals (`src/globals/`)

- **SiteSettings** (new): `shopName`, `hotline`, `zaloUrl`, `messengerUrl`, `facebookUrl`,
  `address`, `geo` (lat/lng numbers), `openingHours` array (days, open, close),
  `bank` group (`bin`, `accountNo`, `accountName`), `defaultOgImage` upload. Read: anyone
  (fields are public anyway); update: `isAdmin` for `bank`, `isEditorOrAdmin` for the rest.
  Replaces `FALLBACK_CONTACT` in `features/content` (error/404 pages read it).
- **Header**, **Footer**: move from `src/Header`, `src/Footer` configs into `src/globals/`
  (configs only; components move in Phase 4). Footer gains a `policies` link group.

### Hooks (`src/hooks/`)

| Hook | Where | Does |
|---|---|---|
| `revalidateOnPublish(pathFor)` | Products, Categories, DeliveryAreas, Posts, SiteSettings | On publish/unpublish/delete: `revalidatePath` of the doc URL (old and new slug) and `revalidateTag` for the collection (lists, sitemap). Skips when `context.disableRevalidate` (seed). |
| `renameUpload` | Media `beforeOperation` (create) | Filename → `slugify(alt || name)` + short hash + ext. |
| `generateOrderCode` | Orders `beforeChange` (create) | `HOA-YYMM-####` using `toShopYYMM()`. Next number = max existing for that month + 1 inside the request transaction; unique index on `code`; on unique violation retry once. |
| `guardPublishedSlug` | inside `slugField` | Blocks slug change on published docs (message tells editor to add a redirect first). |

### Flows

Phase 2 adds read services only where later phases need a stable seam; the pages come
in Phase 4:
- `features/content/site-settings.service.ts`: `getSiteSettings()` (cached, tag
  `site-settings`) → `SiteSettingsView`; error/404 pages switch to it.
- `features/catalog/catalog.types.ts` + `catalog.mapper.ts`: `ProductView`,
  `CategoryView` and mappers (unit-tested). Services come with the pages in Phase 4.

### Errors and logging
- Field validation returns Vietnamese messages (shown in admin).
- Hook side effects (revalidate) log and continue; order code collision → `ConflictError`
  after the retry.
- Seed logs progress with `logger`, no PII.

### Caching and revalidation
Pages don't exist yet, so `revalidatePath` targets the future routes (`/san-pham/<slug>`,
`/hoa/<slug>`, `/giao-hoa/<slug>`, `/blog/<slug>`, `/`). Template `revalidatePost` /
`revalidatePage` hooks are replaced by the shared hook for Posts.

### Seed (`pnpm seed`)
- `src/seed/` run by `payload run src/seed/index.ts`; idempotent (upsert by slug), refuses
  to run when `SITE_ENV=production`.
- Data: 5 occasions (Sinh nhật, Khai trương, Tình yêu, Chúc mừng, Chia buồn), 2 flower
  types, 8 products across them, 3 districts (Quận 1, Quận 3, Bình Thạnh with placeholder
  fees), 2 posts linking products, SiteSettings placeholders, an `editor` user
  `editor@example.com` for testing.
- Product images: generated locally with `sharp` (solid colour + label) so no network or
  stock licences are needed; real photos come from Mom.
- Removes the template demo seed (`src/endpoints/seed`, `/next/seed` route, dashboard
  "Seed" button).

## Trade-offs

| Choice | Picked | Runner-up | Why |
|---|---|---|---|
| Category name field | Keep `title` | Rename to `name` | Template components, search plugin and nested data use `title`; view model hides it. Renaming adds churn for no user benefit. |
| Occasions vs categories | One `categories` collection with `type`, two filtered relations on Products | Separate `occasions` collection | Matches §8; one admin list for Mom; `/hoa/[slug]` serves all types. |
| `flowers[]` | Select hasMany | Relation to `flower-type` categories | §8 says select; cheap filters. Overlaps with flower-type categories, see Needs approval. |
| Order code sequence | Max+1 in transaction + unique index + retry | Postgres sequence per month | No raw SQL objects to migrate; order volume is low. |
| Seed images | Generated with sharp | Committed stock photos | No licence issues, tiny repo. |
| Nested docs plugin | Remove | Keep | URLs are flat; less schema. |
| Orders drafts | No | Drafts | Orders are records, not content; versions not needed. |

## Needs approval

1. **Keep Categories `title`** instead of renaming to `name` (deviates from §8 wording).
2. **Remove the nested-docs plugin** (not in the "keep" list, but it was in the template).
3. **Remove the template demo seed** and dashboard seed button, replaced by `pnpm seed`.
4. **`flowers[]` overlap** with `flower-type` categories: keep both as in §8, or drop
   `flowers[]` and use only the categories? Recommendation: keep both for now (filters vs
   landing pages).
5. **Media image sizes** switch to §8's set (drops template sizes; no real uploads yet).
6. No new dependencies. (`@payloadcms/translations` is a separate open ask.)

## Work breakdown

One concern per commit, migration with the schema commit it belongs to:

1. `feat: add field builders (slug, money, seo, alt text, publish window)` —
   `src/fields/*` — unit: slugify wiring, money validate, window validate.
2. `refactor: move Header/Footer configs to src/globals` — `src/globals/*` — build.
3. `feat: add SiteSettings global` + migration — `src/globals/SiteSettings.ts`,
   `features/content/site-settings.service.ts` — unit: mapper; e2e 404 still renders.
4. `feat: update Media (required alt, spec image sizes, WebP, filename rewrite)` +
   migration — `collections/Media.ts`, `hooks/renameUpload.ts` — unit: filename builder.
5. `feat: extend Categories with type, intro, FAQ, SEO and drafts` + migration;
   `chore: remove nested-docs plugin` — int: public read hides drafts.
6. `feat: add Products collection` + migration — `collections/Products.ts`,
   `features/catalog/catalog.{types,mapper}.ts` — unit: mapper; int: publish visibility.
7. `feat: add DeliveryAreas collection` + migration — unit: cutoff validation.
8. `feat: add Orders collection with order code generation` + migration —
   `collections/Orders.ts`, `hooks/generateOrderCode.ts` — unit: code format/next number;
   int: two concurrent creates get distinct codes; public REST create/read denied.
9. `feat: adjust Posts (excerpt, related products)` + migration.
10. `feat: shared revalidate-on-publish hook` — `hooks/revalidateOnPublish.ts` — unit:
    paths for old/new slug.
11. `feat: add pnpm seed with sample shop data`; `chore: remove template demo seed` —
    `src/seed/*` — run on a fresh DB twice (idempotent).
12. `docs: update CLAUDE.md §8 and README for Phase 2` — tick §9 boxes.

Each schema commit runs `generate:types`, `migrate:create`, and a fresh-DB `pnpm migrate`
(see the `schema-change` skill).

## Verification

- **Editor can create/publish a product with images:** e2e (desktop project) logs in as
  the seeded editor, uploads an image, creates a product, publishes; plus a manual check.
- **Public sees only published:** int tests call the Local API with `overrideAccess:
  false` and no user for products, categories, delivery areas, posts (draft hidden,
  published visible) and orders (denied); REST `GET /api/orders` returns 403.
- **Types regenerate cleanly:** CI step `pnpm generate:types && git diff --exit-code
  src/payload-types.ts` (added in this phase).
- Fresh clone → `pnpm migrate && pnpm seed && pnpm dev` shows seeded data in `/admin`.
- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` green in CI.
