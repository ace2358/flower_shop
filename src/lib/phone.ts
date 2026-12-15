/**
 * Vietnamese phone numbers. Stored as 10 digits starting with 0 ("0901234567").
 * Accepts "+84 901 234 567", "84901234567", "090.123.4567", "0901-234-567".
 */
export function normalizeVNPhone(input: string | null | undefined): string | null {
  if (!input) return null
  let digits = input.replace(/[\s.\-()]/g, '')
  if (digits.startsWith('+84')) digits = `0${digits.slice(3)}`
  else if (digits.startsWith('84') && digits.length === 11) digits = `0${digits.slice(2)}`
  return /^0[35789]\d{8}$/.test(digits) ? digits : null
}

/** "0901234567" → "0901 234 567" for display. */
export const formatVNPhone = (phone: string): string =>
  /^\d{10}$/.test(phone) ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` : phone
