import { describe, expect, it } from 'vitest'

import { formatVNPhone, normalizeVNPhone } from '@/lib/phone'

describe('normalizeVNPhone', () => {
  it.each([
    ['0901234567', '0901234567'],
    ['+84 901 234 567', '0901234567'],
    ['84901234567', '0901234567'],
    ['090.123.4567', '0901234567'],
    ['0389-123-456', '0389123456'],
  ])('%s → %s', (input, expected) => expect(normalizeVNPhone(input)).toBe(expected))

  it.each(['', '12345', '0201234567', '09012345678', 'abc'])('rejects %s', (input) =>
    expect(normalizeVNPhone(input)).toBeNull(),
  )
})

describe('formatVNPhone', () => {
  it('groups 10 digits', () => expect(formatVNPhone('0901234567')).toBe('0901 234 567'))
})
