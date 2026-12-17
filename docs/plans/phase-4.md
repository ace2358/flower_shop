# Phase 4: Public UI (prototype)

Status: **approved** (PR #7) and implemented. Deviations:

- Live preview for products, categories and districts was already wired in Phase 2; this phase makes their pages read drafts in draft mode. An e2e covers the preview link instead of a separate preview test.
- The template `Card`/`CollectionArchive` stay for the `/search` page only (links fixed to the URL map).
- Link fields can now target categories, products and districts (same migration as the blocks), so nav and CTAs can point at shop pages.
- Posts switched from the template `revalidatePost` to the shared `revalidateOnPublish` (tag `posts`, also revalidates `/blog`).
- No README screenshots: Lighthouse scores are in the PR instead.

## Scope

From CLAUDE.md §9 Phase 4:

1. **Layout**
   - Header with the nav from the Header global.
   - Footer with links and policies.
   - A sticky ContactBar (Zalo, Messenger, Call) that is always one tap away.
2. **Components**: ProductCard, ProductGrid, PriceTag, Breadcrumbs, FAQ, a RichText renderer and Gallery.
3. **Pages**:
   - Landing, built from Pages blocks.
   - `/hoa/[slug]` (category or occasion).
   - `/san-pham/[slug]` (product).
   - `/blog` and `/blog/[slug]`.
   - `/giao-hoa/[slug]` (delivery area).
4. **Internal linking**:
   - A product links to its occasions and categories.
   - A post links to its related products.
   - A category links to related posts.
5. **Draft and live preview** for Products and Posts (and for Categories and districts, since they share the same wiring).

**Out of scope:**
- The order form (`/dat-hoa`) is Phase 5. Until then, the product page's call to action is "Nhắn Zalo đặt hoa" and "Gọi", with a `TODO` where the "Đặt hoa" button goes.
- Final visual design (§0.7). This is a clean, accessible prototype.
- An SEO score sidebar.

## Depends on / open questions

- **Shop name, hotline, Zalo and Messenger links (§13).** The ContactBar and footer read them from SiteSettings and hide anything that isn't filled in. The seed placeholders are enough to build and test.
- **Real districts and fees.** The seed's 3 districts are enough for now.
- **Lighthouse** runs locally against `pnpm build && pnpm start` with the seeded DB, using `npx lighthouse` with the preinstalled Chromium. Nothing is added to `package.json`.

## Design

### Routes

| Route | Service call | View model | Metadata / JSON-LD |
|---|---|---|---|
| `/` | `getPageBySlug('home')` | Page blocks | `pageMetadata` (home), Florist (layout) |
| `/[slug]` (about, policies, campaigns) | `getPageBySlug` | Page blocks | metadata, breadcrumbs |
| `/hoa/[slug]` | `getCategoryBySlug`, `listProducts({ categoryId, type })`, `listPosts({ categoryId, limit: 3 })` | `CategoryView`, `ProductCardView[]`, `PostCardView[]` | metadata, breadcrumbs, FAQPage |
| `/san-pham/[slug]` | `getProductBySlug`, `listProducts({ relatedTo, limit: 4 })` | `ProductView`, `ProductCardView[]` | metadata, Product+Offer, breadcrumbs (Home > first occasion > product) |
| `/blog`, `/blog/trang/[n]` | `listPosts({ page })` | `PostCardView[]` | metadata, page 2+ canonical to itself |
| `/blog/[slug]` | `getPostBySlug` | `PostView` (with `relatedProducts` as cards) | metadata, BlogPosting, breadcrumbs (already built) |
| `/giao-hoa/[slug]` | `getDeliveryAreaBySlug`, `listProducts({ featured: true, limit: 8 })` | `DeliveryAreaView` | metadata, breadcrumbs |

- **Slugs:** each route has `generateStaticParams` from published slugs. Unknown or unpublished slugs give `notFound()`. A changed slug falls through to `<PayloadRedirects>`, as the template does.
- **Blog URL (needs approval):** `/posts` becomes `/blog`, as CLAUDE.md §3 already specifies.
  - This is a one-line change in `paths.ts` plus a route-folder rename.
  - A permanent redirect `/posts/:path*` → `/blog/:path*` goes in `next.config` redirects. Nothing is indexed yet, so this is a safety net only.
- **Template routes:** `search` stays (noindex). The `/posts/page/[n]` route becomes `/blog/trang/[n]`.

### Services (`server-only`, React `cache()`, draft-aware)

- `features/catalog/catalog.service.ts`:
  - `getProductBySlug`, `getCategoryBySlug` and `listProducts(filter)`.
  - `listProducts` returns published, sellable-today products first, then the rest, with featured products at the top.
  - It caps results at 48 with no pagination for now; the shop has fewer products than that.
  - The occasion or category filter follows the category `type`.
- `features/content/post.service.ts`: `getPostBySlug` and `listPosts` (paginated at 12, optional category filter), plus a post mapper with `PostCardView` and `PostView`.
- `features/content/delivery-area.service.ts`: `getDeliveryAreaBySlug` and `listDeliveryAreas` (for the footer's "Giao hoa tận nơi" links).
- `features/content/page.service.ts`: `getPageBySlug`. This replaces the inline `payload.find` in `[slug]/page.tsx` (CLAUDE.md §4.2).
- **Draft:** each service takes `{ draft }`. Pages pass `(await draftMode()).isEnabled`. Draft reads use `overrideAccess: true` only while Next draft mode is on, which already requires the preview secret.
- **Caching:** pages are static with on-demand revalidation (the Phase 2 hooks already revalidate the paths and tags). There is no time-based revalidate.

### Components (`src/components/`), props only (view models)

| Component | Where | Notes |
|---|---|---|
| `layout/SiteHeader` | `layout.tsx` | Logo or shop name and nav from the Header global. Mobile menu is a `'use client'` leaf using a disclosure button. Replaces the template's `src/Header` |
| `layout/SiteFooter` | `layout.tsx` | Footer nav, policies, district links, contact info and opening hours. Replaces `src/Footer` |
| `layout/ContactBar` | `layout.tsx` | Fixed to the bottom on mobile, with 3 buttons (Zalo, Messenger, Gọi) of at least 44px. A floating pill on desktop. Hides channels that aren't set. Pages get `padding-bottom` so the bar never covers content |
| `shop/ProductCard`, `shop/ProductGrid` | category, product, district, landing block | `next/image` with the `card` size and real `sizes`. A sold-out badge when not sellable |
| `shop/PriceTag` | card and product page | `formatVND`. Sale price shows the original struck through with `aria-label` text. Shows `priceNote` |
| `shop/Breadcrumbs` | every non-home page | `<nav aria-label="Đường dẫn">` plus an ordered list. The same items feed `jsonLd.breadcrumbs` |
| `shop/Faq` | category, landing block | Native `<details>/<summary>`, with no JS |
| `shop/Gallery` | product page | `'use client'`. Main image with `priority` (LCP) and a thumbnail strip. Swipe or tap to change |
| `RichText` | template's, kept | Lexical renderer, already present |

**Template cleanup in this phase:**
- Remove the theme switcher and dark mode (`providers/Theme`, `HeaderTheme`, `InitTheme`). There's one prototype theme, with design tokens in CSS variables.
- Remove the template's `Card`, `CollectionArchive`, `ArchiveBlock` and `RelatedPosts` (replaced by the shop components).
- AdminBar stays (it's useful for the family when signed in).

### Pages blocks (landing)

CLAUDE.md §8 lists Hero, ProductGrid, RichText, FAQ, CTA and Testimonials. Today's blocks are CallToAction, Content (rich text), MediaBlock, Archive and Form.

- **Keep:** Hero (template heros), CallToAction (CTA), Content (RichText), MediaBlock and Form.
- **Add:**
  - `ProductGridBlock`: a heading, plus either selected products or an occasion with a limit.
  - `FaqBlock`: questions and answers, also emitted as FAQPage JSON-LD.
  - `TestimonialsBlock`: quote, name and optional photo, with no rating stars (§ JSON-LD rules: no fake reviews).
- **Remove:** `Archive`. It lists template posts, and ProductGrid replaces it.
- This is a schema change, so it needs a migration and regenerated types.
- The seed gets a real home page: hero, occasion grid, featured products, FAQ and CTA.

### Errors and logging

- Missing data gives `notFound()`. Unexpected errors reach `error.tsx`, which is already in Vietnamese with contact links.
- Service errors are not caught in pages, so they reach `error.tsx`. Lists in the layout (the footer's districts) use a safe loader that logs and renders nothing.

### Accessibility and performance

- One `<h1>` per page, with landmarks (`header`, `nav`, `main`, `footer`). A "skip to content" link.
- Images go through `next/image` with real `alt` (required since Phase 2) and `sizes`. `priority` is used only for the LCP image (gallery main, hero).
- No client JS except the mobile menu, the gallery and the live preview listener.
- Fonts: Geist (already in use; it covers Vietnamese diacritics) through `next/font`, with no layout shift.

## Trade-offs

| Choice | Picked | Runner-up | Why |
|---|---|---|---|
| Blog URL | `/blog` + 308 from `/posts` | Keep `/posts` | The spec's URL is Vietnamese-friendly and short. Nothing is indexed yet, so it's free to change now |
| Category product list | All, capped at 48, no paging | Paginated grid | A family shop has a small catalog. Paging adds thin duplicate pages for SEO |
| FAQ widget | `<details>` | shadcn Accordion | No JS, accessible by default, and no new dependency |
| Gallery | Small custom client leaf | A carousel library | No new dependency. A main image and thumbnails are enough for a prototype |
| Dark mode | Remove | Keep the template's | Not in the spec, and it doubles the styling surface before a redesign |
| Order CTA before Phase 5 | Zalo/Call buttons on the product page | A disabled "Đặt hoa" button | Customers can actually order through Zalo today |

## Needs approval

1. **`/posts` → `/blog`** (URL change, as specified in CLAUDE.md §3), with a permanent redirect.
2. **Pages blocks:** add ProductGrid, FAQ and Testimonials, and remove Archive. This is a schema change with a migration. Only seed data uses these blocks today.
3. **Remove dark mode and the template's theme switcher.**

No new dependencies.

## Work breakdown

1. `refactor(content): page/post/delivery-area services and post mapper`: move the inline queries out of the routes. Test: unit tests for the mappers, int tests for draft visibility.
2. `feat(catalog): catalog.service (product, category, listProducts)`. Test: int test for ordering (sellable first, featured first) and filters by category type.
3. `refactor(ui): remove dark mode and template archive components`. Test: build and e2e smoke.
4. `feat(ui): SiteHeader, SiteFooter, ContactBar in the root layout`. Test: e2e checks that the contact bar is visible on mobile, hides unset channels and that tap targets are at least 44px.
5. `feat(ui): PriceTag, ProductCard, ProductGrid, Breadcrumbs, Faq, Gallery`. Test: unit tests for PriceTag formatting and the breadcrumb item builder.
6. `feat(pages): /san-pham/[slug]`. Test: e2e on a seeded product, covering the h1, price, Product JSON-LD and links to its occasions.
7. `feat(pages): /hoa/[slug]` with products, FAQ and related posts. Test: e2e covering the FAQPage JSON-LD and a product card link.
8. `feat(pages): /giao-hoa/[slug]`. Test: e2e covering the fee and cutoff shown in Vietnamese format.
9. `feat(blog): move /posts to /blog with redirect; post page related products`. Test: e2e for the 308 from `/posts/x` and a related product card.
10. `feat(blocks): ProductGrid, FAQ, Testimonials blocks; remove Archive` + migration + types + seed home page. Test: e2e checks that the landing renders seeded blocks.
11. `feat(preview): live preview for products, categories, districts`. Test: manual check (documented), plus e2e that the preview route enables draft mode with the secret.
12. `docs: CLAUDE.md Phase 4 boxes, README screenshots of mobile pages`.

## Verification

| Done when | How |
|---|---|
| All pages render from seeded data | e2e for each route type against the seeded DB (CI runs the seed already) |
| Mobile-friendly | e2e on the `mobile-chromium` project: no horizontal scroll, contact bar visible, tap targets ≥ 44px |
| Lighthouse mobile SEO ≥ 95, performance ≥ 85 | `npx lighthouse` (mobile preset) on home, a category, a product and a post against `pnpm start`. Scores go in the PR description |
| Draft / live preview | Manual in admin: edit a product draft and see it in the live preview pane. e2e for the preview route |
