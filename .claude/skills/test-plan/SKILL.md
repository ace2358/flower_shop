---
name: test-plan
description: Decide what to test for a feature or phase in this repo and write the tests (Vitest unit/int, Playwright e2e). Use for "what tests do we need", "write tests for", or when a phase plan needs its verification section.
---

# Test plan

Pick the cheapest test that proves the behaviour, following CLAUDE.md §10.

## Layers in this repo

| Layer       | Tool / command                           | Lives in                     | Use for                                                                                            |
| ----------- | ---------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Unit        | Vitest, `pnpm test` (no DB, runs in CI)  | `tests/unit/**/*.test.ts`    | `lib/*`, mappers, SEO builders, zod schemas, access functions, pricing, order codes, proxy handler |
| Integration | Vitest, `pnpm test:int` (DB from `.env`) | `tests/int/**/*.int.spec.ts` | services and hooks against Payload Local API (order create, revalidate, code generation)           |
| E2E         | Playwright, `pnpm test:e2e`              | `tests/e2e/*.e2e.spec.ts`    | smoke paths: home, product with JSON-LD, order happy path, 404, admin basics                       |

Many unit tests, some integration, few e2e. Keep e2e to smoke paths; they run on mobile
(Pixel 7) and desktop projects with `vi-VN` locale and `Asia/Ho_Chi_Minh` timezone.

## Must-cover cases for this shop

- **Money:** integer VND only; formatting with `.` grouping and `₫`; parse `450k`, `1tr5`.
- **Time zone:** the day changes at 17:00 UTC; same-day cutoffs; `HOA-YYMM` uses shop month.
- **Slugs:** diacritics, `đ`, spacing, punctuation.
- **Orders:** client prices ignored; delivery fee from area; totals; code uniqueness under
  concurrent creates; Telegram failure doesn't fail the order.
- **Access:** public sees only published; editors can't change roles; orders not public.
- **Validation:** Vietnamese error messages per field; phone normalisation.
- **SEO:** title ≤ 60, description 140–160, canonical, JSON-LD shape.

## Rules

- Test behaviour, not Payload or Next internals. Skip trivial getters and generated code.
- Unit tests never touch the network or DB; env comes from `vitest.config.mts`.
- Use `it.each` tables for input/output utilities.
- Never skip, disable or loosen a test to get green; fix the cause.
- After a failure, re-run only the failing file while fixing (`pnpm test <path>`).

## Output

For a plan: a table of behaviour → layer → test file → example cases, plus gaps in current
coverage. When asked to write tests, add them in the matching folder and run the layer.
