import { toShopYYMM } from '@/lib/dates'

/** Order codes look like HOA-2702-0001: prefix, shop-time YYMM, 4+ digit sequence. */
export const ORDER_CODE_PATTERN = /^HOA-\d{4}-\d{4,}$/

export const orderCodePrefix = (date: Date = new Date()): string => `HOA-${toShopYYMM(date)}-`

/** Next code after the month's latest code (or the first one if none). */
export function nextOrderCode(prefix: string, lastCode?: string | null): string {
  const last = lastCode?.startsWith(prefix) ? Number(lastCode.slice(prefix.length)) : 0
  const next = Number.isSafeInteger(last) ? last + 1 : 1
  return `${prefix}${String(next).padStart(4, '0')}`
}
