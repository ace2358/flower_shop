# Phase 3: SEO foundation

Status: **approved** (PR #5) and implemented. Deviations:

- `robots.ts` lives at `src/app/robots.ts`: Next only serves it from the app root, not a route group.
- The sitemap refreshes on the collections' existing tags (`products`, `categories`, `delivery-areas`, `posts-sitemap`, `pages-sitemap`) rather than a new `sitemap` tag, so no hook changes were needed.
- The Rich Results Test on staging was added to the Phase 6 checklist.

## Scope

From CLAUDE.md §9 Phase 3:

1. `features/seo/buildMetadata`: one function that gives every page its `<title>` (≤ 60 chars), meta
   description (140–160 chars), canonical URL, Open Graph and Twitter tags, with fallbacks when an
   editor left SEO fields empty. `lang="vi"` is already set on `<html>`.
2. JSON-LD builders, typed with `schema-dts` and unit-tested: Florist (LocalBusiness), Product +
   Offer, BreadcrumbList, FAQPage, BlogPosting.
3. `sitemap.ts` built from the database: products, categories, posts, delivery areas, pages, plus
   image entries.
4. `robots.ts`: block `/admin`, `/api`, the order success page and preview routes. Block everything
   when `SITE_INDEXABLE=false`.
5. SEO plugin `generateTitle`, `generateDescription` and `generateURL`, so the admin's Google preview
   shows the real title, description and URL for every collection.

**Out of scope:** the public pages themselves (`/hoa`, `/san-pham`, `/giao-hoa`, `/blog`) are
Phase 4. This phase builds the builders and wires them into the routes that exist today (home,
`[slug]` pages, posts). Phase 4 pages then call the same builders, so each new page needs only
one or two lines. The SEO score sidebar is Phase 8.

## Depends on / open questions

- **Shop name and domain (§13).** Titles use `<page title> | <shopName>`, taken from SiteSettings.
  The placeholder name works for now, so this doesn't block the work.
- **Google Rich Results Test** needs a public URL, which arrives with staging in Phase 6. Until then,
  the JSON-LD is checked with unit tests and the `schema-dts` types. A Playwright test also checks
  that each page has valid JSON in its `<script type="application/ld+json">`.
- `docs/SEO-PLAYBOOK.md` is still missing from the handover. It would set which keyword each page
  owns, and it doesn't block the plumbing.

## Design

### Module layout (`src/features/seo/`)

| File | What it does |
|---|---|
| `seo.types.ts` | `SeoInput` (title, description, image, path, type, noindex, publishedTime…) and `SiteSeoDefaults` (shopName, default OG image, site URL) |
| `seo.text.ts` | Pure helpers: `clampTitle`, `clampDescription` (cut on a word boundary and add `…`), `plainTextFromLexical`, `absoluteUrl(path)` |
| `build-metadata.ts` | `buildMetadata(input, defaults): Metadata`. Pure, no I/O |
| `json-ld.ts` | `jsonLd.florist`, `.product`, `.breadcrumbs`, `.faq`, `.article`, all returning `WithContext<…>` from `schema-dts` |
| `JsonLd.tsx` | Server component that renders `<script type="application/ld+json">` and escapes `<` so content can't break out of the tag |
| `seo.service.ts` | `server-only`. Loads `SiteSeoDefaults` from `getSiteSettings()` (already cached by tag) |
| `seo.plugin.ts` | `generateTitle`, `generateDescription` and `generateURL` for the Payload SEO plugin, using the same text helpers and a single `pathFor(collection, slug)` |
| `paths.ts` | `pathFor('products', slug)` gives `/san-pham/<slug>`, and so on. This becomes the single map of URL prefixes, so `generatePreviewPath`, `revalidateOnPublish`, the sitemap and canonicals all read the same table |

### Metadata rules (`buildMetadata`)

- **Title:**
  - `meta.title` if set, otherwise the document's name or title.
  - ` | <shopName>` is added only when the result still fits in 60 characters, else the bare title is clamped.
  - The home page uses `<shopName> – <tagline>`.
- **Description:**
  - `meta.description`, otherwise `shortDescription` or `excerpt`, otherwise the plain text of the intro.
  - Clamped to 160 characters.
  - Under 140 characters is allowed but flagged in the admin (the plugin's preview already shows the length).
- **Canonical:** absolute `NEXT_PUBLIC_SITE_URL + path`, lowercase, no trailing slash, no query string.
- **Open Graph:**
  - `og:type` is `website` (or `article` for posts), with `og:locale` `vi_VN` and `og:site_name` set to shopName.
  - The image comes from the `og` size (1200×630) of `meta.image`, then the first product image or hero image, then SiteSettings `defaultOgImage`.
- **Twitter:** `summary_large_image`, with the same title, description and image.
- **robots:** `noindex, nofollow` when `SITE_INDEXABLE=false` or the document asks for it (search and success pages). Middleware already sends `X-Robots-Tag`, and the meta tag is a second safety net.
- **Template code:** delete the template's `generateMeta.ts` and `mergeOpenGraph.ts` (Payload branding) and replace their call sites.

### JSON-LD

| Builder | Used on | Key fields |
|---|---|---|
| `florist(settings)` | Root layout (every page) | `@type: Florist`, name, url, telephone, address (`PostalAddress`, `addressLocality: Hồ Chí Minh`, `addressCountry: VN`), geo, `openingHoursSpecification` from SiteSettings, `sameAs` (Facebook, Zalo), `priceRange` |
| `product(view, url)` | `/san-pham/[slug]` (Phase 4) | name, image[], description, sku = slug, brand = shop, `Offer` with price (sale price if set), `priceCurrency: VND`, availability (`InStock`/`OutOfStock` from `isAvailable` + publish window), `seller` |
| `breadcrumbs(items)` | Every non-home page | `ListItem` with position, name, absolute item URL |
| `faq(items)` | Categories with FAQ, landing FAQ block | `Question` / `acceptedAnswer`, with plain text taken from Lexical |
| `article(post, url)` | `/blog/[slug]` | headline, image, datePublished, dateModified, author, publisher = Florist |

Rules:
- Only emit fields we really have; leave out empty ones rather than send `""`.
- Prices are integer VND, written as numbers.
- No reviews or ratings (we have none, and fake ones get penalised).

### Sitemap and robots

- Replace `next-sitemap` (the template's postbuild step plus the `(sitemaps)` routes) with Next's
  built-in `app/(frontend)/sitemap.ts` and `robots.ts`. CLAUDE.md §3 already lists these files.
  This removes a dependency and the generated `public/robots.txt` and `public/sitemap.xml`.
- `sitemap.ts`:
  - Calls `features/seo/sitemap.service.ts`, which fetches published products, categories, posts, active delivery areas and pages. It selects only `slug`, `updatedAt` and image URLs, with `depth: 1`.
  - Each entry has `lastModified` and `images` (Next's sitemap supports image entries).
  - Product entries are dropped when the product is outside its publish window.
  - Cached with `unstable_cache` under the tag `sitemap`. The Phase 2 `revalidateOnPublish` hook also revalidates that tag.
- `robots.ts`:
  - When `SITE_INDEXABLE=true`: allow `/`, disallow `/admin`, `/api`, `/dat-hoa/thanh-cong`, `/next/` (preview) and `/search`, and link the sitemap.
  - Otherwise: `Disallow: /` for everyone.

### SEO plugin (admin preview)

- `seoPlugin({ generateTitle, generateDescription, generateURL })`. The plugin passes `collectionSlug` and the document, so one function handles every collection through `pathFor`.
- `generateTitle` reads shopName from SiteSettings with `req.payload.findGlobal`, so the admin preview matches the live page.

### Errors and logging

- The builders are pure and don't throw on missing data; they fall back.
- `sitemap.service` errors are logged with pino and an empty section is returned for that collection. A broken sitemap should never take down the page or the build.

### Caching and revalidation

- Metadata is built in `generateMetadata`, which shares the page's request-deduped `cache()` service calls, so there are no extra DB round trips.
- SiteSettings are already tag-cached (`global_site-settings`); a change to them revalidates the layout, which covers the Florist JSON-LD.
- The sitemap tag is revalidated from `revalidateOnPublish`.

## Trade-offs

| Choice | Picked | Runner-up | Why |
|---|---|---|---|
| Sitemap | Next `sitemap.ts` | Keep `next-sitemap` | Built in (§0.6), already in the §3 layout, and one less dependency and postbuild step. One file is enough for our few hundred URLs |
| Title suffix | Add ` \| shopName` only when it fits in 60 | Always add it, let Google truncate | The keyword-bearing part stays visible on mobile results |
| JSON-LD typing | `schema-dts` | Hand-written types | Listed in §4.5. Catches wrong property names at compile time |
| Where Florist JSON-LD lives | Root layout | Home page only | Google reads LocalBusiness from any page, and the layout already has SiteSettings |
| Product/category metadata wiring | Builders now, pages in Phase 4 | Build stub pages now | Avoids UI work out of phase order. The builders are fully unit-tested now |
| URL prefix map | One `paths.ts` | Keep prefixes scattered (preview, revalidate) | Single source, so a later URL change touches one file (plus a redirect) |

## Needs approval

1. **Add `schema-dts`** (dev-time types only, no runtime code). It is named in CLAUDE.md §4.5, so this is just a heads-up.
2. **Remove `next-sitemap`** and the template's `/pages-sitemap.xml` and `/posts-sitemap.xml` routes. Nothing is indexed yet, so no redirect is needed.

No URL or slug changes. Blog posts move from `/posts` to `/blog` in Phase 4, as the spec already says.

## Work breakdown

1. `refactor(seo): single URL prefix map in features/seo/paths.ts`. Update `generatePreviewPath` and the `revalidateOnPublish` callers. Test: unit test for `pathFor`.
2. `feat(seo): text helpers and buildMetadata`. Covers `seo.types.ts`, `seo.text.ts`, `build-metadata.ts` and `seo.service.ts`. Test: unit tests for clamping (Vietnamese text, word boundary), fallbacks, canonical, OG image fallback, and noindex.
3. `chore: add schema-dts`.
4. `feat(seo): JSON-LD builders and JsonLd component`. Test: unit tests for each builder (snapshot plus key fields), `</script>` escaping, and empty fields left out.
5. `feat(seo): wire metadata and Florist JSON-LD into existing routes`. Covers the layout, home, `[slug]` and `posts/[slug]`, and deletes `generateMeta` and `mergeOpenGraph`. Test: e2e checks of `<title>`, canonical, `og:image` and JSON-LD parsing.
6. `feat(seo): sitemap.ts and robots.ts from the database`. Removes `next-sitemap`. Test: unit test of entry mapping, plus an e2e check that `/sitemap.xml` lists the seeded product, category, district and post, and that `/robots.txt` is `Disallow: /` when not indexable.
7. `feat(seo): SEO plugin generate functions`. Test: unit test of the three functions per collection.
8. `docs: CLAUDE.md §9 Phase 3 boxes, note on paths.ts`.

## Verification

| Done when | How |
|---|---|
| Correct `<title>`, meta, canonical and OG per route type | e2e on home, a page and a post today. Product, category, district and blog are covered by `buildMetadata` unit tests now and by e2e in Phase 4 |
| Valid JSON-LD | Unit tests with `schema-dts` types. e2e parses every `ld+json` block. Google Rich Results Test on staging in Phase 6 (added to the Phase 6 checklist) |
| Sitemap from DB | e2e against the seeded DB |
| Robots | e2e with `SITE_INDEXABLE=false` (the CI default). Unit test of the indexable branch |
| Admin preview | Manual: open a seeded product in admin and press "Auto-generate"; the preview shows `/san-pham/<slug>` and the shop name |
