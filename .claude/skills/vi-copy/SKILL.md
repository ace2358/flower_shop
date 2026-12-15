---
name: vi-copy
description: Write or review customer-facing Vietnamese copy in this repo (buttons, form labels and errors, empty states, success pages, SEO titles and descriptions). Use for "what should this say", "review the copy", or any new user-facing string.
argument-hint: '<screen, component, or strings to review>'
---

# Vietnamese UX copy

All customer-facing text is Vietnamese (CLAUDE.md §1). Code, comments and logs stay English.

## Voice

- Warm, polite and short, like the family talking to a customer at the shop. Address the
  customer as "bạn"; the shop is "shop".
- Plain everyday words; no English loanwords when a common Vietnamese word exists
  ("đặt hoa", not "order"), except brand names (Zalo, Messenger).
- Full diacritics always. No ALL CAPS sentences.
- Most customers are on phones: put the key word first, keep buttons to 2–4 words.

## Patterns

- **CTAs:** verb first and specific: "Đặt hoa ngay", "Nhắn Zalo", "Gọi shop",
  "Xem mẫu hoa". Not "Gửi" or "OK".
- **Form labels:** noun phrases: "Tên người nhận", "Số điện thoại", "Ngày giao".
  Mark optional fields "(không bắt buộc)" rather than starring required ones.
- **Field errors:** what's wrong and how to fix, one sentence: "Số điện thoại cần đủ 10 số,
  ví dụ 0901234567." Never blame the customer.
- **General errors:** use `DEFAULT_USER_MESSAGE` or the same shape: what happened + a way out
  (retry, Zalo, phone). Never expose technical details.
- **Empty states:** what's empty + what to do: "Chưa có mẫu hoa trong mục này. Nhắn Zalo
  để shop tư vấn mẫu phù hợp nhé."
- **Success (order):** confirm, give the order code and next step: payment via VietQR with
  the exact transfer note, and that the shop will call to confirm.
- **Money and dates:** `formatVND` (450.000 ₫) and `dd/MM/yyyy`; times as "14:30".

## SEO strings

- Title ≤ 60 characters, main keyword first, shop name last: "Hoa sinh nhật giao nhanh
  Quận 1 | <Tên shop>".
- Meta description 140–160 characters, includes the keyword, a benefit and a call to
  action.
- Keep keyword ↔ page ownership from `docs/SEO-PLAYBOOK.md`; don't target the same keyword
  on two pages.

## Consistency

Use the same term for the same thing everywhere: "đặt hoa" (order), "giao hoa" (delivery),
"mẫu hoa" (product), "phí giao" (delivery fee), "lời nhắn trên thiệp" (card message). Add
new terms here when you introduce them.

## Output

For reviews: a table of current → suggested → why. For new copy: the strings ready to paste,
with any SEO length counts.
