---
name: ui-critique
description: Critique a page or component's usability and layout in this repo (mobile-first, prototype stage). Use for "review this page", "how does this look", or before calling Phase 4 UI work done.
argument-hint: '<route, component, or screenshot>'
---

# UI critique

The public UI is a prototype that will be redesigned (CLAUDE.md §0.7). Critique usability,
structure and conversion, not final visual style.

## How to look

1. Run `pnpm dev`, open the route with Playwright on the `mobile-chromium` project first,
   then desktop. Take screenshots; read them.
2. Use seeded data, plus an empty state and a long Vietnamese product name.

## Framework

1. **First 2 seconds on a phone:** is it obvious this is a flower shop in HCMC that delivers
   today? Is the main action visible without scrolling?
2. **Path to order:** count taps from landing to a placed order or a Zalo message. The
   ContactBar (Zalo / Messenger / Call) must be one tap away on every page.
3. **Trust:** real photos, price clearly shown (`formatVND`), delivery areas and cut-off
   times, reviews or policies within reach.
4. **Hierarchy:** one `<h1>`; price and CTA stand out on product pages; occasion pages lead
   to products quickly.
5. **Mobile and 4G:** layout at 360 px wide, no horizontal scroll, LCP image prioritised,
   no heavy client components where a server component works.
6. **Consistency:** shadcn/ui primitives and design tokens, not one-off styles; styling stays
   in components so a redesign doesn't touch data or logic.
7. **Accessibility basics:** run `a11y-review` for detail; flag obvious issues here.
8. **Copy:** run `vi-copy` for wording; flag unclear or English strings here.

## Feedback rules

- Be specific and say why ("Giá nằm dưới ảnh thứ 3 nên phải cuộn mới thấy").
- Suggest the fix; prefer structural fixes over cosmetic ones at this stage.
- Note what works.

## Output

```markdown
## UI critique: <route>

**Stage:** prototype

### Blocks ordering

### Should fix

### Later (redesign)

### Works well
```
