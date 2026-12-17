import { describe, expect, it } from 'vitest'

import {
  absoluteUrl,
  clampDescription,
  clampText,
  clampTitle,
  firstNonEmpty,
  plainTextFromLexical,
  titleWithShopName,
} from '@/features/seo/seo.text'

const len = (s: string) => [...s].length

describe('clampText', () => {
  it('keeps short text as is, with whitespace squashed', () => {
    expect(clampText('  Bó   hồng  đỏ ', 60)).toBe('Bó hồng đỏ')
  })

  it('cuts long Vietnamese text on a word boundary and adds …', () => {
    const text =
      'Hoa sinh nhật tươi giao nhanh trong ngày tại TP.HCM, bó hoa hồng đỏ sang trọng cho người thương'
    const out = clampTitle(text)
    expect(len(out)).toBeLessThanOrEqual(60)
    expect(out.endsWith('…')).toBe(true)
    expect(text.startsWith(out.slice(0, -1))).toBe(true)
    expect(out.slice(0, -1)).not.toMatch(/\s$/)
  })

  it('never splits a combined Vietnamese character', () => {
    const decomposed = 'Hoa hồng '.normalize('NFD').repeat(20)
    const out = clampDescription(decomposed)
    expect(len(out)).toBeLessThanOrEqual(160)
    expect(out.normalize('NFC')).toBe(out)
  })

  it('hard-cuts a single long word', () => {
    expect(clampText('a'.repeat(100), 10)).toBe(`${'a'.repeat(9)}…`)
  })
})

describe('titleWithShopName', () => {
  it('adds the shop name when it fits', () => {
    expect(titleWithShopName('Bó hồng đỏ', 'Tiệm Hoa')).toBe('Bó hồng đỏ | Tiệm Hoa')
  })

  it('drops the shop name rather than truncating the title', () => {
    const title = 'Hoa chúc mừng khai trương giao nhanh quận 1 quận 3 giá tốt'
    expect(titleWithShopName(title, 'Tiệm Hoa Gia Đình')).toBe(title)
  })

  it('does not repeat the shop name', () => {
    expect(titleWithShopName('Tiệm Hoa', 'Tiệm Hoa')).toBe('Tiệm Hoa')
    expect(titleWithShopName('Liên hệ', '')).toBe('Liên hệ')
  })
})

describe('firstNonEmpty', () => {
  it('skips null, undefined and blank values', () => {
    expect(firstNonEmpty([null, '  ', undefined, ' Hoa '])).toBe('Hoa')
    expect(firstNonEmpty([null, ''])).toBeNull()
  })
})

describe('plainTextFromLexical', () => {
  it('joins text across paragraphs', () => {
    const value = {
      root: {
        type: 'root',
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'Giao hoa' }] },
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'tận nơi ' },
              { type: 'text', text: 'quận 1.' },
            ],
          },
        ],
      },
    }
    expect(plainTextFromLexical(value)).toBe('Giao hoa tận nơi quận 1.')
  })

  it('returns an empty string for empty values', () => {
    expect(plainTextFromLexical(null)).toBe('')
    expect(plainTextFromLexical({})).toBe('')
  })
})

describe('absoluteUrl', () => {
  const site = 'https://hoa.example.vn'

  it('joins the site origin and path', () => {
    expect(absoluteUrl(site, '/san-pham/bo-hong')).toBe('https://hoa.example.vn/san-pham/bo-hong')
    expect(absoluteUrl(site, '/')).toBe('https://hoa.example.vn/')
  })

  it('drops query, hash and trailing slash', () => {
    expect(absoluteUrl(site, '/hoa/sinh-nhat/?utm_source=fb#top')).toBe(
      'https://hoa.example.vn/hoa/sinh-nhat',
    )
  })

  it('keeps already-absolute URLs on their own host', () => {
    expect(absoluteUrl(site, 'https://cdn.example.vn/a.webp')).toBe('https://cdn.example.vn/a.webp')
  })
})
