---
name: pr-review
description: Review a change in this repo against CLAUDE.md before it merges. Use for "review this PR", "check my diff", "is this ready to merge", or before marking your own PR ready.
argument-hint: '<PR number, branch, or empty for the current diff>'
---

# PR review

Review a diff against this repo's rules first, then general correctness, security and
performance. Report findings; don't rewrite the PR unless asked.

## Get the diff

- PR number: `gh api repos/{owner}/{repo}/pulls/<n>/files` and the PR body.
- Branch or none: `git diff origin/main...HEAD`.
- Read the full file around each hunk, not only the hunk.

## 1. Repo rules (CLAUDE.md)

- **§0 rules:** one concern per commit with Conventional Commit messages; no new dependency
  outside the listed ones without approval; no `.env` or secrets; no weakened TS strictness;
  every `any` has a `// reason:` comment; slug changes on published pages add a redirect;
  unsure spots are `// TODO(manh): …` and listed in the PR body.
- **Dependency direction (§3):** routes → `features/*` → Payload Local API / `lib/*`.
  Components get view models only and never import Payload. Collections and hooks never
  import from `app/`.
- **Patterns (§4):** reads go through services wrapped in `cache()`; Payload docs are mapped
  to view models; external services sit behind a port interface; side effects live in hooks.
- **Conventions (§5):** server components by default; `import 'server-only'` on server
  modules; named exports; file naming; integer VND via `lib/money`; dates via `lib/dates`;
  slugs via `lib/slug`; forms use the same zod schema client and server.
- **Errors (§6):** actions return `Result` via `toActionError`, never throw to the client;
  user-facing text is Vietnamese and leaks no internals; side-effect failures are logged, not
  rethrown; phones and addresses are masked in logs.
- **Env (§7):** new variables are in `lib/env.ts` and `.env.example`; server code reads `env`,
  not `process.env`.

## 2. Payload and Next specifics

- **Access control:** every new collection/global/field has explicit access. Public reads are
  `publishedOnly`; Orders have no public read or REST create; only admins change roles.
- **Drafts:** public queries never return drafts; `draft: true` only in preview.
- **Schema change:** a migration in `src/migrations/`, regenerated `payload-types.ts`, and
  `generate:importmap` if admin components changed.
- **Queries:** explicit `depth` and `limit`; no N+1 loops of `payload.find`; `select` when
  only a few fields are needed.
- **Caching:** content changes trigger `revalidatePath`/`revalidateTag`; no time-based
  revalidate except as a safety net.
- **SEO pages:** one `<h1>`, metadata and JSON-LD via `features/seo`, `next/image` with real
  `alt` and `sizes`.

## 3. General

- Security: injection, XSS via rich text, open redirects, SSRF in fetches, auth bypass,
  rate limit and Turnstile on public forms.
- Correctness: empty/null input, VND overflow or decimals, time zone edges (17:00 UTC is
  midnight in Vietnam), off-by-one in order codes, race conditions on code generation.
- Tests: new logic has unit tests; behaviour changes update e2e smoke tests.

## 4. Definition of done (§12)

Check each box and say which are unmet: lint, typecheck, tests and build pass; env vars
documented; migration + types for schema changes; Vietnamese, friendly errors; metadata +
JSON-LD + alt text; docs updated when a pattern or decision changed.

## Output

```markdown
## Review: <PR title>

**Verdict:** Ready / Needs changes / Needs discussion

### Must fix

| # | File:line | Issue | Rule |

### Should fix

| # | File:line | Suggestion |

### Definition of done

- [x] / [ ] each §12 item

### Good

- <what is solid, briefly>
```

Lead with "Must fix". Cite the CLAUDE.md section for each rule-based finding. Skip empty
sections.
