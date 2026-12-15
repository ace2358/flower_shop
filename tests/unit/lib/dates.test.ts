import { describe, expect, it } from 'vitest'

import {
  addShopDays,
  formatShopDate,
  formatShopDateTime,
  getShopDateParts,
  isBeforeCutoff,
  shopDateTimeToUtc,
  toShopDateString,
  toShopYYMM,
} from '@/lib/dates'

describe('shop time zone helpers', () => {
  it('rolls over to the next shop day at 17:00 UTC', () => {
    expect(toShopDateString(new Date('2027-02-05T16:59:00Z'))).toBe('2027-02-05')
    expect(toShopDateString(new Date('2027-02-05T17:00:00Z'))).toBe('2027-02-06')
  })

  it('returns shop-local parts', () => {
    expect(getShopDateParts(new Date('2027-02-05T17:30:00Z'))).toEqual({
      year: 2027,
      month: 2,
      day: 6,
      hour: 0,
      minute: 30,
      weekday: 6,
    })
  })

  it('builds YYMM in shop time', () => {
    // 31 Jan 2027 20:00 UTC is already 1 Feb in Vietnam
    expect(toShopYYMM(new Date('2027-01-31T20:00:00Z'))).toBe('2702')
  })

  it('converts shop-local date/time to UTC', () => {
    expect(shopDateTimeToUtc('2027-02-06', '08:00').toISOString()).toBe('2027-02-06T01:00:00.000Z')
    expect(shopDateTimeToUtc('2027-02-06').toISOString()).toBe('2027-02-05T17:00:00.000Z')
    expect(() => shopDateTimeToUtc('06/02/2027')).toThrow(RangeError)
    expect(() => shopDateTimeToUtc('2027-02-06', '8:00')).toThrow(RangeError)
  })

  it('adds days across month and year boundaries', () => {
    expect(addShopDays('2027-01-31', 1)).toBe('2027-02-01')
    expect(addShopDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addShopDays('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('checks same-day cutoffs in shop time', () => {
    const at = (iso: string) => new Date(iso)
    // 13:59 and 14:00 in Vietnam
    expect(isBeforeCutoff('14:00', at('2027-02-05T06:59:00Z'))).toBe(true)
    expect(isBeforeCutoff('14:00', at('2027-02-05T07:00:00Z'))).toBe(false)
    expect(() => isBeforeCutoff('25:00')).toThrow(RangeError)
  })

  it('formats for display in vi-VN', () => {
    expect(formatShopDate(new Date('2027-02-05T17:30:00Z'))).toBe('06/02/2027')
    expect(formatShopDateTime('2027-02-06T07:30:00Z')).toContain('14:30')
    expect(formatShopDateTime('2027-02-06T07:30:00Z')).toContain('06/02/2027')
  })
})
