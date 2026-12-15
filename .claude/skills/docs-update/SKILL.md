---
name: docs-update
description: Write or update this repo's docs (CLAUDE.md, README, ADRs, docs/plans, runbooks, family admin guides). Use when a pattern or decision changed, for "document this", "write an ADR", "write a runbook", or a how-to for Mom and Bim.
---

# Docs update

CLAUDE.md §0.5: when architecture, a pattern or a decision changes, update the docs in the
same PR.

## Where things go

| Doc                           | Audience           | Holds                                              |
| ----------------------------- | ------------------ | -------------------------------------------------- |
| `CLAUDE.md`                   | Claude and Manh    | how to work, conventions, phases, locked decisions |
| `docs/ARCHITECTURE.md`        | developers         | why the system is shaped this way                  |
| `docs/decisions/ADR-NNN-*.md` | developers         | one notable decision each (see ADR-001)            |
| `docs/plans/phase-<n>.md`     | Manh               | phase plans from the `phase-plan` skill            |
| `docs/SEO-PLAYBOOK.md`        | Manh, Mom          | keyword → page ownership, content rules            |
| `docs/runbooks/*.md`          | whoever is on call | deploy, restore backup, rotate secrets             |
| `docs/guides/*.md`            | Mom, Bim           | admin how-tos, **in Vietnamese**                   |
| `README.md`                   | new developer      | setup in under 5 minutes, commands                 |

## Rules

- Lead with what the reader needs to do. Commands in code blocks that work when copied.
- Link instead of duplicating; one source of truth per fact (env list lives in
  `lib/env.ts` + `.env.example`, commands in `package.json` + README table).
- Code, comments and developer docs in English; family guides in plain Vietnamese with
  screenshots of the admin where it helps.
- When you change a decision in CLAUDE.md §2 or a pattern in §4–§7, add or update an ADR:
  Status, Date, Context, Decision, Alternatives, Consequences.
- Tick phase checklists in §9 only when the phase's "Done when" is verified.
- Keep `.env.example` and the README command table in sync with code in the same PR.

## Runbook template

```markdown
# <Task>

**When:** <trigger> **Needs:** <access, tools>

1. <step with command>

## Check it worked

## Roll back
```
