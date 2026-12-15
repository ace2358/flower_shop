/**
 * Money is integer VND everywhere (no decimals). Format only at the edge.
 */

const NBSP = ' '

export const isVND = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0

/** 450000 → "450.000 ₫" (non-breaking space before ₫ so it never wraps). */
export function formatVND(amount: number): string {
  if (!Number.isSafeInteger(amount)) {
    throw new TypeError(`formatVND expects an integer amount, got ${amount}`)
  }
  const sign = amount < 0 ? '-' : ''
  const grouped = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${sign}${grouped}${NBSP}₫`
}

/**
 * Parse user/admin input into integer VND. Accepts "450.000 ₫", "450,000", "450000",
 * "450k" and "1.5tr" / "1tr5". Returns null for anything else.
 */
export function parseVND(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null
  if (typeof input === 'number') return isVND(input) ? input : null

  const s = input
    .trim()
    .toLowerCase()
    .replace(/\s|₫|đ|vnd/g, '')
  if (s === '') return null

  const shorthand = s.match(/^(\d+)(?:[.,](\d+))?(k|tr)(\d*)$/)
  if (shorthand) {
    const [, whole, frac = '', unit, tail = ''] = shorthand
    const multiplier = unit === 'k' ? 1_000 : 1_000_000
    // "1tr5" means 1.5 million
    const fraction = frac || tail
    const value = Number(`${whole}.${fraction || '0'}`) * multiplier
    return Number.isSafeInteger(Math.round(value)) ? Math.round(value) : null
  }

  // Thousands separators only: "450.000" or "450,000" or plain digits
  if (/^\d{1,3}([.,]\d{3})+$/.test(s) || /^\d+$/.test(s)) {
    const value = Number(s.replace(/[.,]/g, ''))
    return Number.isSafeInteger(value) ? value : null
  }

  return null
}
