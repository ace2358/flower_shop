import { describe, expect, it } from 'vitest'

import { isValidSlug, slugify } from '@/lib/slug'

describe('slugify', () => {
  it.each([
    ['Bó hồng đỏ', 'bo-hong-do'],
    ['Hoa Khai Trương', 'hoa-khai-truong'],
    ['ĐÀO TẾT', 'dao-tet'],
    ['Lẵng hoa chúc mừng — 2027!', 'lang-hoa-chuc-mung-2027'],
    ['  nhiều   khoảng   trắng  ', 'nhieu-khoang-trang'],
    ['Quận 1', 'quan-1'],
    ['Hoa cưới (cô dâu)', 'hoa-cuoi-co-dau'],
    ['ơ ư ă â ê ô', 'o-u-a-a-e-o'],
  ])('%s → %s', (input, expected) => {
    expect(slugify(input)).toBe(expected)
    expect(isValidSlug(slugify(input))).toBe(true)
  })

  it('handles precomposed and decomposed input the same way', () => {
    const composed = 'Hồng'.normalize('NFC')
    const decomposed = 'Hồng'.normalize('NFD')
    expect(slugify(composed)).toBe(slugify(decomposed))
  })

  it('returns an empty string when nothing is left', () => {
    expect(slugify('!!!')).toBe('')
  })
})

describe('isValidSlug', () => {
  it.each(['bo-hong-do', 'quan-1', 'a'])('accepts %s', (s) => expect(isValidSlug(s)).toBe(true))
  it.each(['Bo-hong', '-bo', 'bo-', 'bo--hong', 'bó', ''])('rejects %s', (s) =>
    expect(isValidSlug(s)).toBe(false),
  )
})
