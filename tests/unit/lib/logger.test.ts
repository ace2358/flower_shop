import { describe, expect, it } from 'vitest'

import { maskAddress, maskPhone } from '@/lib/logger'

describe('PII masking', () => {
  it('masks phone numbers', () => {
    expect(maskPhone('0901234567')).toBe('090****567')
    expect(maskPhone('+84 901 234 567')).toBe('849*****567')
    expect(maskPhone('12345')).toBe('*****')
    expect(maskPhone(undefined)).toBe('')
  })

  it('keeps only the last address part', () => {
    expect(maskAddress('12 Lê Lợi, Phường Bến Nghé, Quận 1')).toBe('…, Quận 1')
    expect(maskAddress('12 Lê Lợi')).toBe('…')
    expect(maskAddress('')).toBe('')
  })
})
