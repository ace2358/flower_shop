/**
 * Business dates in the shop's time zone. Store UTC; compute and display in Asia/Ho_Chi_Minh.
 * Vietnam is UTC+7 all year (no DST), which some helpers below rely on.
 */

export const SHOP_TIME_ZONE = 'Asia/Ho_Chi_Minh'
export const SHOP_UTC_OFFSET = '+07:00'

export type ShopDateParts = {
  year: number
  month: number // 1-12
  day: number
  hour: number // 0-23
  minute: number
  weekday: number // 0 = Sunday
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: SHOP_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  weekday: 'short',
  hourCycle: 'h23',
})

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function getShopDateParts(date: Date = new Date()): ShopDateParts {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  ) as Record<string, string>
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    weekday: WEEKDAYS.indexOf(parts.weekday ?? ''),
  }
}

const pad = (n: number, width = 2) => n.toString().padStart(width, '0')

/** Calendar date in the shop's time zone, e.g. "2027-02-06". */
export function toShopDateString(date: Date = new Date()): string {
  const { year, month, day } = getShopDateParts(date)
  return `${year}-${pad(month)}-${pad(day)}`
}

/** "YYMM" in shop time, for order codes like HOA-2702-0001. */
export function toShopYYMM(date: Date = new Date()): string {
  const { year, month } = getShopDateParts(date)
  return `${pad(year % 100)}${pad(month)}`
}

/** Shop-local date ("2027-02-06") + time ("14:30") → the UTC instant. */
export function shopDateTimeToUtc(dateString: string, time = '00:00'): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new RangeError(`Invalid shop date/time: ${dateString} ${time}`)
  }
  const date = new Date(`${dateString}T${time}:00${SHOP_UTC_OFFSET}`)
  if (Number.isNaN(date.getTime())) throw new RangeError(`Invalid shop date: ${dateString}`)
  return date
}

/** Add whole days to a shop-local date string. */
export function addShopDays(dateString: string, days: number): string {
  const base = shopDateTimeToUtc(dateString, '12:00')
  return toShopDateString(new Date(base.getTime() + days * 86_400_000))
}

/** True if `now` (shop time) is strictly before the "HH:mm" cutoff on the same shop day. */
export function isBeforeCutoff(cutoff: string, now: Date = new Date()): boolean {
  const match = cutoff.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!match) throw new RangeError(`Invalid cutoff time: ${cutoff}`)
  const { hour, minute } = getShopDateParts(now)
  return hour * 60 + minute < Number(match[1]) * 60 + Number(match[2])
}

const displayDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: SHOP_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const displayDateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: SHOP_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** "06/02/2027" */
export const formatShopDate = (date: Date | string): string => displayDate.format(new Date(date))

/** "14:30 06/02/2027" (vi-VN order) */
export const formatShopDateTime = (date: Date | string): string =>
  displayDateTime.format(new Date(date))
