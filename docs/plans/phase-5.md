# Phase 5: Order flow

Status: **draft**, waiting for review.

## Scope

From CLAUDE.md §9 Phase 5:

1. `order.schema.ts`: one zod schema with Vietnamese error messages. The client form (react-hook-form + zodResolver) and the Server Action both use it.
2. `createOrderAction`: rate limit, then Turnstile, then validation, then the service. It returns a `Result` and never throws to the client.
3. `order.service.create`:
   - Prices come from the database, never from the client.
   - The delivery fee comes from the district.
   - The service computes the total and the order code.
4. Payments:
   - A `PaymentProvider` port with a VietQR adapter that builds the QR image URL.
   - A success page `/dat-hoa/thanh-cong` that shows the QR, the amount, and the order code as the transfer note.
5. Notifications:
   - A `Notifier` port with a Telegram adapter, called when an order is created.
   - Logs mask phone numbers and addresses.
6. Playwright e2e: home, then product, then order, then a success page that shows the QR.

**Changed since the handover (from the Flower Planning sheet, 2026-12-21).** The site goes live before Tết, but orders open only at the soft launch, around 22/02. This phase therefore ships the whole order flow behind an admin switch, **"Nhận đơn trên web"**, which is off by default:

- **Switch off:**
  - `/dat-hoa` shows "Shop đang nhận đặt hoa qua Zalo và điện thoại" with the contact buttons.
  - Product pages keep the current Zalo/Call buttons.
  - The action refuses orders.
- **Switch on:** the "Đặt hoa" button appears on product pages and the form works.

Opening orders becomes one tick in the admin, with no deploy.

**Out of scope:**
- A cart or multi-product web orders. One product and a quantity per web order; staff can still add more lines in the admin.
- Online payment confirmation (payOS) and Zalo OA (Phase 8).
- Customer accounts and order tracking.
- An order board for Mom (the ops app, Phase 8).
- Final design.

## Depends on / open questions

None of these block coding. They all have placeholders or switches.

| Needed | From | By | How the build copes until then |
|---|---|---|---|
| Real districts, fees, same-day cutoff | Mẹ, Thắng | 18/01 | Seed districts; fees come from the admin |
| Time slots | Mẹ | 18/01 | The current 6 two-hour slots, `TODO(manh)` stays |
| COD allowed? | Thắng | 18/01 | Switch **"Cho phép COD"** in SiteSettings, off by default |
| Bank account for VietQR | Thắng | 18/01 | Read from SiteSettings → Ngân hàng. If empty, the success page says the shop will send payment details over Zalo |
| Telegram bot + family group | Manh | before soft launch | Without `TELEGRAM_*` the notifier only logs |
| Turnstile keys | Manh | Phase 6 | Cloudflare's test keys in dev and CI |
| Soft launch date | Thắng, Mẹ, Bim | 28/12 | The switch, so the date isn't coded anywhere |

## Design

### Data model

One migration covers everything below.

**Orders: three new fields.** All are additive, and there's no data to migrate.

- `source`: a select with `web | phone | zalo | messenger | facebook | other`. It's required, defaults to `phone` in the admin, and the action sets `web`. This feeds the PRD's "orders by source" metric (F10).
- `clientRef`: text, unique, indexed, hidden in the admin. It holds a UUID that the form generates once per order. If the same submission arrives twice (a double tap, or a 4G retry), the service returns the existing order instead of creating a second one.
- `deliveryAreaName`: a text snapshot of the district name, like the price snapshots, so renaming a district doesn't rewrite old orders.

**SiteSettings: a new tab "Đặt hàng"**, editable by admin only:

- `ordersOpen` (checkbox, default false).
- `codEnabled` (checkbox, default false).
- `orderNotice` (textarea, optional). A short note shown above the form, e.g. "Đơn Tết đặt trước 3 ngày".

The seed sets `ordersOpen: true` so dev and e2e can test the flow.

**Hooks.**
- The existing `generateOrderCode` and `prepareOrder` stay as they are. `prepareOrder` keeps snapshots the service already set, so admin orders and web orders share the same total logic.
- New `notifyNewOrder` (`afterChange`, create, `source === 'web'` only). It calls `getNotifier().notifyNewOrder(view)` without awaiting, catches and logs errors, and never blocks the save. Staff-entered orders don't ping the group, because the person typing it already knows.

### Flows

**Order page** (`/dat-hoa?sp=<product-slug>`, a server component):

1. `getOrderSettings()` reads the switches and `getProductBySlug(slug)` reads the product.
2. If orders are closed, it shows the "đặt qua Zalo" panel.
3. If the product is missing or not sellable, it shows the form with a product picker, using the `listProducts({ sellable })` service.
4. It renders the `OrderForm` client leaf with:
   - a small `OrderProductView` (id, name, image, unit price),
   - the active districts with fee and cutoff,
   - the time slots,
   - the COD flag,
   - the Turnstile site key.

**Form (client).**
- Fields: product qty, the customer (name, phone), the recipient (name, phone, with a "Người nhận là tôi" checkbox that copies the customer), address, district, delivery date, time slot, card message, payment method, and the Turnstile widget.
- The price summary (subtotal + fee = total) updates live, but only for display.
- The submit button disables while pending.
- Field errors from the server map back onto the inputs.
- Mobile-first: one column, native date input, `inputmode="tel"`, ≥ 44px targets.

**Action** (`createOrderAction(input)` in `order.actions.ts`):

1. `assertRateLimit('order', ip)`: 5 orders per 10 minutes per IP.
2. `verifyTurnstile(token, ip)`.
3. `orderInputSchema.parse(input)`.
4. `orderService.create(data)`.
5. It returns `ok({ code, receiptUrl })`. The form then does `router.push(receiptUrl)`.

**Service** (`order.service.create`, server-only):

1. If orders are closed, it throws a `ConflictError` with the message "Shop tạm chưa nhận đơn trên web, bạn nhắn Zalo giúp shop nhé."
2. If `clientRef` already exists, it returns that order. This is the idempotency check.
3. It loads the product with `overrideAccess: false`, so it must be published, and checks it's sellable (available and inside its sale window). Otherwise it throws a `ValidationError` on `productId`.
4. It loads the district, which must be published and active.
5. **Delivery date rules**, pure functions in `order.rules.ts` using `lib/dates`:
   - The date is today or later in shop time, and at most 60 days ahead.
   - Same day is allowed only before the district's cutoff.
   - For today, a slot whose start has already passed is rejected.
6. It builds the items from the database: `nameSnapshot`, `priceSnapshot = resolvePrice(product).price`, and qty. It computes the totals with `computeOrderTotals`.
7. If `paymentMethod === 'cod'` while COD is off, it throws a `ValidationError`.
8. `payload.create({ collection: 'orders', overrideAccess: true, data })`. Only the service builds `data`; nothing from the client is spread into it.
   - If the order code collides on the unique index, it retries once (the Phase 2 note).

**Receipt link.**
- The URL is `/dat-hoa/thanh-cong?ma=<code>&k=<sig>`, where `sig` = HMAC-SHA256(code, `PAYLOAD_SECRET`), cut to 16 bytes and base64url-encoded.
- Order codes are sequential and guessable, so the signature stops anyone from reading other people's orders.
- The page shows only:
  - the code,
  - the product name and qty,
  - the delivery date and slot,
  - the total,
  - the payment block.
- It never shows names, phones or the address. It has `noindex`, and robots already disallows it.

**Payments.**
- `features/payments/payment-provider.ts` defines `PaymentProvider { createPaymentInstruction(order: OrderReceiptView, bank: BankInfo): PaymentInstruction }`.
- `vietqr.provider.ts` returns:
  - `{ kind: 'vietqr', imageUrl, bankBin, accountNo, accountName, amount, note: code }`, where `imageUrl` = `https://img.vietqr.io/image/<bin>-<accountNo>-compact2.png?amount=<total>&addInfo=<code>&accountName=<name>`;
  - or `{ kind: 'manual' }` when bank info is missing.
- COD orders get `{ kind: 'cod' }`.
- `getPaymentProvider()` picks the adapter.
- `next.config` `images.remotePatterns` and the report-only CSP `img-src` gain `img.vietqr.io`.

**Notifications.**
- `features/notifications/notifier.ts` defines `Notifier { notifyNewOrder(order: OrderNotificationView): Promise<void> }`.
- `telegram.notifier.ts` calls the Bot API `sendMessage` with `fetch`. It uses a 5s `AbortSignal.timeout` and no retry, because sending isn't idempotent and a duplicate alert is worse than a logged miss. Failures become an `ExternalServiceError`.
- `log.notifier.ts` is used when `TELEGRAM_*` isn't set.
- The message is in Vietnamese and lists:
  - the code and total,
  - the product and qty,
  - the date and slot,
  - the district and address,
  - the customer and recipient names and phones,
  - the card message,
  - the payment method,
  - an admin link.
- Full details are fine in the private family group. Logs never get them.

**Cross-cutting.**
- `lib/rate-limit.ts`: an in-memory token bucket in a `Map` with lazy expiry and a size cap, so no LRU package is needed. It's behind a small `RateLimiter` interface so it can move to Postgres later (§7).
- `lib/client-ip.ts`: reads `CF-Connecting-IP`, then the first `X-Forwarded-For`, then `'unknown'`. `TODO(manh)`: in Phase 6, trust these headers only from Cloudflare/Caddy.
- `lib/turnstile.ts`: `verifyTurnstile` posts to Cloudflare's `siteverify` with a 5s timeout and one retry, because verification is idempotent. If `TURNSTILE_SECRET_KEY` is unset it skips verification, but only when `SITE_ENV=development`. `env.ts` requires both Turnstile keys when `SITE_ENV=production`.
- `lib/mask.ts`: `maskPhone('0901234567')` → `090****567` and `maskAddress` (first word + `…`). These are used in every order log line.
- The Turnstile widget loads Cloudflare's script with `next/script` (`lazyOnload`), only on `/dat-hoa`. No package.

**View models** (in `order.types.ts`): `OrderInput` (z.infer), `OrderProductView`, `OrderFormOptions` (districts, slots, cod), `OrderReceiptView`, `OrderNotificationView`, `PaymentInstruction`.

### Errors and logging

| Situation | Error | Customer sees |
|---|---|---|
| Bad field | `ValidationError` with `fieldErrors` | Message under the field |
| Too many submits | `RateLimitedError` | "Bạn thao tác hơi nhanh…" |
| Turnstile fails | `ValidationError` on `turnstileToken` | "Vui lòng xác minh lại…" |
| Orders closed, product gone | `ConflictError` / `ValidationError` | A friendly message + Zalo link |
| Payload or DB failure | logged, `INTERNAL` | The default message + Zalo |
| Telegram down | logged in the hook only | Nothing; the order is saved |
| Bad or missing receipt signature | `notFound()` | The 404 page |

Every order log line has `requestId`, `code`, `maskPhone(customerPhone)` and the district. It never has the full phone, address or card message.

### Caching and revalidation

- `/dat-hoa` reads search params, so it's dynamic. The product and district reads still go through the cached services.
- `/dat-hoa/thanh-cong` is dynamic and `noindex`.
- `getOrderSettings()` uses the existing SiteSettings tag, so ticking "Nhận đơn trên web" shows up on the next request. `revalidateSiteSettings` also revalidates the layout, so the product pages' button appears.
- Product pages stay static. The "Đặt hoa" button is rendered from `ordersOpen` at build/revalidate time, and a settings change revalidates them.

## Trade-offs

| Choice | Picked | Runner-up | Why |
|---|---|---|---|
| Opening orders after Tết | Admin switch in SiteSettings | Env flag + redeploy | Thắng/Mẹ can open orders on the day without Manh |
| Web order size | 1 product + qty | Cart in localStorage | Most flower orders are one bouquet; a cart is a lot of UI for v1. Staff can add lines in admin |
| QR | img.vietqr.io image URL | Build the EMVCo payload and render the QR locally (`qrcode` package) | No dependency, the handover asks for an image URL, and it's standard for VN banks. Risk: a third-party host; the bank details are printed as text too, so the page works if the image fails |
| Receipt access | HMAC-signed link | Random token stored on the order | No extra field, and the secret already exists |
| Double submit | `clientRef` idempotency + disabled button | Button only | 4G retries are real; a duplicate order costs flowers |
| Telegram retry | None | One retry | `sendMessage` isn't idempotent |
| Rate limiter | In-memory Map | `lru-cache` | One instance, tiny volume, no new package |
| Notify on admin orders | No (web only) | Always | The staff member typing the order already knows |
| COD | Admin switch, off | Hard-code prepaid | The answer is due 18/01; no code change when it arrives |

## Needs approval

1. **New dependency: `@hookform/resolvers`** (v5, supports zod 4). §5 already names `zodResolver`, which lives in this package. This is the only new package.
2. **Schema additions:**
   - Orders: `source`, `clientRef`, `deliveryAreaName`.
   - SiteSettings: the "Đặt hàng" tab (`ordersOpen`, `codEnabled`, `orderNotice`).
   - All are additive, with no renames.
3. **Env rule:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` become required when `SITE_ENV=production`.
4. **New public URLs:** `/dat-hoa` and `/dat-hoa/thanh-cong`, as already planned in §3. No existing URL changes.
5. **Docs:** CLAUDE.md corrections in this PR:
   - Thắng owns business, not Bim.
   - Orders open after Tết via the switch.
   - The Google Sheet is the source of truth for business and timeline.

## Work breakdown

Commits are listed in order. Estimate: about 35–40 hours, finishing around 04/01 at 18–20 h/week.

1. `feat(lib): rate limiter, client IP, masking helpers`. Files: `lib/rate-limit.ts`, `client-ip.ts`, `mask.ts`. Tested with unit tests (bucket refill/expiry, IP header order, masks).
2. `feat(lib): Turnstile verification`. Files: `lib/turnstile.ts`, the env rule. Tested with unit tests (fetch mocked: pass, fail, timeout and retry, dev skip) and an env test.
3. `feat(orders): order source, client ref, district snapshot; SiteSettings ordering switches`. Files: collections, migration, types, seed. Tested with an int test: a web order can't be created over REST, and the seed has `ordersOpen`.
4. `feat(orders): zod schema and delivery rules`. Files: `order.schema.ts`, `order.rules.ts`. Tested with unit tests:
   - phone normalisation,
   - required fields with Vietnamese messages,
   - date window, cutoff and past slot in `Asia/Ho_Chi_Minh` (fake timers),
   - COD off.
5. `feat(orders): order service`. Files: `order.service.ts`, `order.types.ts`, `order.mapper.ts`. Tested with int tests:
   - a tampered price and fee are ignored,
   - an unpublished or unavailable product is rejected,
   - a repeat `clientRef` returns the same order,
   - orders closed is rejected,
   - the totals.
6. `feat(payments): PaymentProvider port and VietQR adapter`. Tested with unit tests (URL encoding, amount, manual fallback, COD).
7. `feat(notifications): Notifier port, Telegram and log adapters, afterChange hook`. Tested with unit tests (message format, timeout → ExternalServiceError) and an int test (a failing notifier doesn't block the save, admin orders don't notify).
8. `feat(orders): createOrderAction`. Tested with unit tests (rate limited, Turnstile fail, Zod → fieldErrors, `ok` result with a signed receipt URL).
9. `feat(ui): order page and form`. Files: `dat-hoa/page.tsx`, `components/shop/OrderForm.tsx`, the closed panel, the "Đặt hoa" button on product pages. Tested with a component test (live totals, recipient copy, error mapping).
10. `feat(ui): success page with VietQR`. Files: `dat-hoa/thanh-cong/page.tsx`, `lib/receipt-link.ts`. Tested with a unit test (sign/verify) and an e2e for a bad signature → 404.
11. `test(e2e): order happy path`. Product → form → Turnstile test key → success page shows the QR with the right amount and the code. A second test: when orders are closed, the page shows the Zalo panel.
12. `docs: Phase 5 boxes, order flow notes`. Files: CLAUDE.md §8/§9, `.env.example`, this plan's status.

## Verification

| "Done when" item | How it's checked |
|---|---|
| An order appears in admin | e2e happy path, then int test reads it back with `source: web` and the right snapshots |
| Telegram message arrives | Manual, with a real bot in a test group (Manh, when the bot exists); automated tests use a fake notifier |
| Success page shows correct VietQR | e2e asserts the QR `img` URL has the right amount and `addInfo` = order code |
| Tampered client price is ignored | Int test sends `price`, `priceSnapshot` and `deliveryFee` in the input; the stored order uses DB values (the schema also strips unknown keys) |
| Extra: orders closed | e2e with the switch off shows the Zalo panel; the action returns `CONFLICT` |

Also, per §12: lint, typecheck, unit + int + e2e, build, the a11y check on `/dat-hoa`, and Lighthouse on the order page (performance ≥ 85 with Turnstile lazy-loaded).
