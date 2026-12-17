import { describe, expect, it } from 'vitest'

import { suggestDescription, suggestTitle, suggestURL } from '@/features/seo/seo.plugin'

const site = 'https://hoa.example.vn'

describe('suggestTitle', () => {
  it('uses the product name, category title or district plus the shop name', () => {
    expect(suggestTitle('products', { name: 'Bó hồng đỏ' }, 'Tiệm Hoa')).toBe(
      'Bó hồng đỏ | Tiệm Hoa',
    )
    expect(suggestTitle('categories', { title: 'Hoa sinh nhật' }, 'Tiệm Hoa')).toBe(
      'Hoa sinh nhật | Tiệm Hoa',
    )
    expect(suggestTitle('delivery-areas', { district: 'Quận 1' }, 'Tiệm Hoa')).toBe(
      'Quận 1 | Tiệm Hoa',
    )
  })

  it('uses just the shop name on the home page', () => {
    expect(suggestTitle('pages', { slug: 'home', title: 'Home' }, 'Tiệm Hoa')).toBe('Tiệm Hoa')
  })
})

describe('suggestDescription', () => {
  it('prefers the short description, then excerpt, then intro text', () => {
    expect(suggestDescription({ shortDescription: 'Hồng đỏ Đà Lạt', excerpt: 'x' })).toBe(
      'Hồng đỏ Đà Lạt',
    )
    expect(suggestDescription({ excerpt: 'Mẹo giữ hoa' })).toBe('Mẹo giữ hoa')
    expect(
      suggestDescription({
        intro: {
          root: { children: [{ type: 'paragraph', children: [{ text: 'Giao hoa quận 1' }] }] },
        },
      }),
    ).toBe('Giao hoa quận 1')
    expect(suggestDescription({})).toBe('')
  })

  it('clamps to 160 characters', () => {
    expect([...suggestDescription({ excerpt: 'hoa '.repeat(80) })].length).toBeLessThanOrEqual(160)
  })
})

describe('suggestURL', () => {
  it('builds the public URL per collection', () => {
    expect(suggestURL('products', { slug: 'bo-hong-do' }, site)).toBe(
      'https://hoa.example.vn/san-pham/bo-hong-do',
    )
    expect(suggestURL('delivery-areas', { slug: 'quan-1' }, site)).toBe(
      'https://hoa.example.vn/giao-hoa/quan-1',
    )
    expect(suggestURL('pages', { slug: 'home' }, site)).toBe('https://hoa.example.vn/')
  })

  it('falls back to the site root without a slug', () => {
    expect(suggestURL('products', {}, site)).toBe('https://hoa.example.vn/')
  })
})
