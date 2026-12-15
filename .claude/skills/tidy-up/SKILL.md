---
name: tidy-up
description: Simplify and clean up recently changed code in this repo without changing behaviour (duplication, dead code, wrong layer, over-abstraction). Use for "clean this up", "simplify", or before opening a PR.
---

# Tidy up

Quality-only pass on the current diff. It does not hunt for bugs (use `pr-review` or
`security-check` for that) and does not change behaviour.

## Scope

`git diff origin/main...HEAD` plus the files it touches. Leave unrelated template code alone
unless asked; it gets replaced in later phases.

## Look for

- **Reuse:** logic that already exists in `lib/*` (money, dates, slug, errors, result),
  `src/fields/` builders, `src/access/`, or a feature service. Replace copies with calls.
- **Right layer (CLAUDE.md §3):** Payload calls inside components or pages → move to a
  `features/*` service; raw Payload docs passed to components → map to a view model;
  side effects in pages → move to a hook.
- **Dead code:** unused exports, params, imports, commented-out code, leftover template
  pieces the change made unused.
- **Over-abstraction:** interfaces with one implementation that isn't a port (§4.4), wrapper
  functions that only forward, options nobody passes. Prefer plain functions.
- **Readability:** long functions split by step; early returns; names that say the domain
  (`deliveryFee`, not `fee2`); comments only for the non-obvious _why_.
- **Conventions (§5):** named exports, kebab-case files, `name.role.ts` in features, no
  barrel files, `'use client'` only on interactive leaves, `import 'server-only'` where due.
- **Types:** use generated `payload-types.ts` and `z.infer`; remove hand-written duplicates;
  no `any` without `// reason:`.

## Steps

1. List the cleanups with file:line and a one-line why.
2. Apply them in small commits (`refactor: …`), one concern each.
3. Run `pnpm lint && pnpm typecheck && pnpm test`; build if routes or config changed.
4. Report what changed and anything you chose not to touch.
