---
name: security-check
description: Security pass on a change or feature in this repo (Payload access, public forms, orders, PII, env/secrets, headers). Use for "is this safe?", before merging anything that touches orders, auth, forms, uploads or external calls.
argument-hint: "<PR number, branch, or area such as 'order flow'>"
---

# Security check

Focused security review for this shop. `pr-review` covers general rules; this goes deeper on
the places attackers and mistakes actually hit here.

## Get the scope

- PR or branch: `git diff origin/main...HEAD` (or `gh api repos/{owner}/{repo}/pulls/<n>/files`).
- An area ("order flow"): read its collection, hooks, `features/*` service/actions, routes.

## Checklist

**Access control (Payload)**

- Every collection/global/field sets access for create, read, update, delete (and `admin`).
- Public reads return only `_status: published` (`publishedOnly`). Drafts only via preview.
- Orders: no public read, no REST/GraphQL create; created only through the Server Action.
- Only admins create users or change `role` (field-level access). Editors see only themselves.
- `overrideAccess: true` in Local API calls only where the caller already enforced access,
  with a comment saying why. Never with input from the client.

**Public input (order form, contact form)**

- Same zod schema client and server; server parses `unknown` input.
- Prices, fees and totals recomputed from the DB; client values ignored.
- Rate limit (`lib/rate-limit.ts`) and Turnstile verified server-side before any write.
- Phone/address normalised; lengths capped; no HTML accepted in plain-text fields.

**Output and rendering**

- Rich text rendered through Payload's Lexical renderer; no `dangerouslySetInnerHTML` on
  user or CMS strings except JSON-LD built by `features/seo` (serialised safely).
- Redirect targets (preview, redirects plugin) are relative or allow-listed; no open redirect.
- Errors to clients are Vietnamese `userMessage` only; no stack, SQL, or IDs of other records.

**PII and logs**

- Phones and addresses masked (`maskPhone`, `maskAddress`) or redacted in logs.
- Telegram messages contain only what the family needs; no full card message in logs.

**Secrets and config**

- New secrets only via `lib/env.ts` + `.env.example` (empty value). Nothing in code, tests,
  fixtures or `NEXT_PUBLIC_*`.
- Staging: Basic Auth on, `X-Robots-Tag: noindex`; `SITE_INDEXABLE` only in production.

**External calls and uploads**

- Outbound fetches use fixed hosts (Telegram, VietQR, Anthropic, R2); no URL from input
  (SSRF). Timeout ~5 s, one retry for idempotent calls, wrapped in `ExternalServiceError`.
- Media: image MIME types only, size limit, filenames slugified.

**Headers and dependencies**

- Security headers in `next.config.ts` unchanged or tightened; CSP changes noted.
- New dependencies approved (CLAUDE.md §0.3); run `pnpm audit --prod` and report highs.

## Output

```markdown
## Security check: <scope>

### Findings

| # | Severity | File:line | Issue | Fix |
(Severity: Critical / High / Medium / Low)

### Checked, no issues

- <areas covered>

### Needs Manh's decision

- <risk accepted or trade-off>
```

Security findings stay open until Manh decides; don't mark them resolved yourself.
