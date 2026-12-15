---
name: a11y-review
description: Check a page or component in this repo for accessibility (WCAG 2.1 AA, mobile-first, Vietnamese). Use for "check accessibility", "a11y", or before marking UI work done.
argument-hint: '<route, component path, or PR>'
---

# Accessibility review

The UI is a prototype (CLAUDE.md §0.7) but must be accessible and mobile-friendly now; a
redesign keeps the structure.

## How to check

1. Read the components/routes in scope.
2. Run the app (`pnpm dev`) and open the page with Playwright on the `mobile-chromium`
   project (Pixel 7). Use the accessibility snapshot and keyboard (Tab/Shift+Tab/Enter).
3. Zoom to 200% and check nothing overlaps or is cut off.

## Checklist (WCAG 2.1 AA, adapted)

- **Language:** `<html lang="vi">`; any English text marked `lang="en"`.
- **Structure:** one `<h1>`; heading levels in order; `header`, `nav`, `main`, `footer`
  landmarks; breadcrumbs in a `nav` with `aria-label`.
- **Images:** `next/image` with real Vietnamese `alt` (product name + key detail);
  decorative images `alt=""`.
- **Contrast:** text ≥ 4.5:1 (≥ 3:1 for large text), icons and borders ≥ 3:1. Check theme
  tokens in `globals.css`, including dark mode.
- **Touch targets:** ≥ 44×44 px (`min-h-11`), especially ContactBar (Zalo / Messenger /
  Call), menu, quantity and date pickers. Enough spacing between targets.
- **Keyboard:** everything reachable and usable; visible focus ring; no focus traps in the
  mobile menu or dialogs; skip link to `main`.
- **Forms (order form):** every input has a `<label>`; required fields marked in text, not
  only colour; errors in Vietnamese, linked with `aria-describedby`, focus moves to the first
  error; phone input uses `type="tel"` and `inputMode`; date and time slot pickers are
  native or keyboard-accessible.
- **Links:** text says where it goes ("Nhắn Zalo", not "Bấm vào đây"); external links open
  in a new tab only for Zalo/Messenger and say so to screen readers if needed.
- **Motion and media:** no autoplay with sound; respects `prefers-reduced-motion`.
- **Prices:** `formatVND` output readable by screen readers (no splitting digits into spans).

## Output

```markdown
## Accessibility: <scope>

| # | Severity | Where | Issue | WCAG | Fix |

### Passed
```

Severity: Critical (blocks a task such as ordering), Major, Minor. Fix Critical before merge.
