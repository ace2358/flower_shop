import { describe, expect, it } from 'vitest'

import { formatVND, isVND, parseVND } from '@/lib/money'

const NBSP = ' '

describe('formatVND', () => {
  it.each([
    [0, '0'],
    [500, '500'],
    [450000, '450.000'],
    [1250000, '1.250.000'],
    [-30000, '-30.000'],
  ])('%i → %s ₫', (amount, digits) => {
    expect(formatVND(amount)).toBe(`${digits}${NBSP}₫`)
  })

  it('rejects non-integers', () => {
    expect(() => formatVND(1.5)).toThrow(TypeError)
    expect(() => formatVND(Number.NaN)).toThrow(TypeError)
  })
})

describe('parseVND', () => {
  it.each([
    ['450000', 450000],
    ['450.000', 450000],
    ['450,000', 450000],
    ['450.000 ₫', 450000],
    ['450.000đ', 450000],
    ['1.250.000 VND', 1250000],
    ['450k', 450000],
    ['1tr', 1000000],
    ['1.5tr', 1500000],
    ['1tr5', 1500000],
    [' 2 tr ', 2000000],
    [350000, 350000],
  ])('%s → %i', (input, expected) => {
    expect(parseVND(input)).toBe(expected)
  })

  it.each(['', 'abc', '45.00', '1.2.3', '-100', '12,5'])('rejects %s', (input) => {
    expect(parseVND(input)).toBeNull()
  })

  it('rejects non-integer numbers and nullish', () => {
    expect(parseVND(1.5)).toBeNull()
    expect(parseVND(-1)).toBeNull()
    expect(parseVND(null)).toBeNull()
    expect(parseVND(undefined)).toBeNull()
  })
})

describe('isVND', () => {
  it('accepts non-negative safe integers only', () => {
    expect(isVND(0)).toBe(true)
    expect(isVND(450000)).toBe(true)
    expect(isVND(-1)).toBe(false)
    expect(isVND(1.5)).toBe(false)
    expect(isVND('450000')).toBe(false)
  })
})
