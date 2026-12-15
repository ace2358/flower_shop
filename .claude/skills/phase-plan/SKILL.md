---
name: phase-plan
description: Plan the next phase from CLAUDE.md §9 before writing code. Use when starting a phase ("start Phase 2", "plan the order flow"), or when a phase's design (data model, flows, boundaries) needs deciding.
---

# Phase plan

Turn one phase of CLAUDE.md §9 into a reviewed plan before any code. Adapted from a general
system-design framework to this repo: one developer, one Next.js + Payload monolith, a hard
Tết 2027 deadline.

## Steps

1. **Confirm the phase is next.** Read CLAUDE.md §9. The previous phase's checklist must be
   ticked and its "Done when" met. If not, say what is missing and stop.
2. **Collect the inputs.** Read the phase checklist, §8 (data model), §3–§7 (layout, patterns,
   conventions, errors, cross-cutting), the ADRs in `docs/decisions/`, and the current code it
   touches. Note anything in §13 (open questions) that the phase depends on.
3. **Requirements.**
   - Functional: one line per checklist item, phrased as behaviour.
   - Non-functional that matter here: mobile on 4G, SEO, Vietnamese copy, integer VND,
     `Asia/Ho_Chi_Minh`, editor-friendly admin for non-technical family members.
   - Constraints: listed dependencies only (§0.3), Payload/Next built-ins first (§0.6).
4. **Design.** Cover only what the phase needs:
   - Data: collections/globals/fields (which `src/fields/` builders), relations, indexes,
     access per operation, drafts/versions, hooks, and the migration.
   - Flow: route → `features/*` service/action → Payload Local API. Name the view models.
   - Errors: which `AppError` subclasses, what `notFound()` / `error.tsx` covers, what is
     logged and masked.
   - Caching: static params, `revalidatePath`/`revalidateTag` from which hook.
   - External services: port interface + adapter, env flags in `lib/env.ts`.
5. **Trade-offs.** For each real choice, give the option picked, the runner-up, and why, in
   one or two lines. Anything that changes a locked decision (§2), URL structure, or a slug
   or field name with data needs Manh's OK: list it under "Needs approval".
6. **Work breakdown.** Ordered, one concern per commit (Conventional Commits). Each item
   names files and the test that proves it. End with how "Done when" will be verified.
7. **Write it down.** Save to `docs/plans/phase-<n>.md` and open it as a draft PR, or post it
   for review if asked. Do not start coding until Manh agrees or says to proceed.

## Plan template

```markdown
# Phase <n>: <name>

## Scope

<checklist items, and what is explicitly out of scope>

## Depends on / open questions

<§13 items, missing docs, decisions needed>

## Design

### Data model

### Flows

### Errors and logging

### Caching and revalidation

## Trade-offs

| Choice | Picked | Runner-up | Why |

## Needs approval

<new dependencies, locked-decision changes, URL/slug changes>

## Work breakdown

1. <commit message> — files — test

## Verification

<how each "Done when" item is checked>
```
