---
name: schema-change
description: Add or change a Payload collection, global, or field in this repo. Use when creating Products/Orders/etc., adding a field, changing access, or editing hooks on a collection.
---

# Schema change

Every Payload schema change follows the same steps so data, types and migrations stay in
sync.

## Before you start

- Changing a collection slug or a field name that already holds data needs Manh's OK
  (CLAUDE.md §0.3). Prefer adding a field and migrating data over renaming.
- Check §8 for the agreed fields. If the change differs, note it for the PR and update §8.

## Steps

1. **Config only in `src/collections/` or `src/globals/`.** Build fields with the builders in
   `src/fields/` (`slugField`, `moneyField`, `seoTab`, `altTextField`, `publishWindowFields`).
   Add a builder there rather than repeating field config.
2. **Access on every operation** from `src/access/`: public content reads use
   `publishedOnly`; writes use `isEditorOrAdmin`; Orders are never publicly readable or
   creatable over REST.
3. **Public content** gets `versions: { drafts: true }`, a slug, and the SEO tab.
4. **Money** fields are integers (VND). **Dates** are stored UTC.
5. **Hooks** go in `src/hooks/` and are wired in the collection: revalidation in
   `afterChange`, notifications fire-and-forget, validation errors thrown as Payload
   `APIError`/`ValidationError`.
6. **Register** new collections/globals in `src/payload.config.ts`.
7. **Regenerate and migrate:**
   ```bash
   pnpm generate:types
   pnpm generate:importmap          # only if admin components changed
   pnpm migrate:create <short_name>
   ```
   Read the generated SQL. Add data backfills to the `up` function when existing rows need
   values (see `src/migrations/*_add_user_roles.ts`). Make `down` reverse it.
8. **Check against a fresh database:**
   ```bash
   docker compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -c "create database schema_check"
   DATABASE_URI=postgres://postgres:postgres@localhost:5432/schema_check pnpm migrate
   ```
9. **Map, don't leak:** update the feature's mapper and view model in `src/features/<name>/`
   so components never see raw Payload docs.
10. **Test:** unit tests for access functions, hooks logic and mappers; update seed data and
    e2e smoke tests if pages use the data.
11. **Verify:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.

## Commit

One concern per commit, for example:
`feat: add Products collection`, then `feat: add migration for Products`, then
`test: cover product mapper`. List any field that differs from §8 in the PR body.
