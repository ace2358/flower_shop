import { describe, expect, it } from 'vitest'

import { toPostView } from '@/features/content/post.mapper'
import type { Post, Product } from '@/payload-types'

describe('toPostView', () => {
  const product = {
    id: 9,
    name: 'Bó hồng',
    slug: 'bo-hong',
    price: 450000,
    images: [],
  } as unknown as Product

  it('keeps populated related products and drops ids (unpublished)', () => {
    const view = toPostView({
      id: 1,
      title: 'Mẹo giữ hoa',
      slug: 'meo-giu-hoa',
      excerpt: '  ',
      content: { root: { children: [] } },
      relatedProducts: [product, 12],
      populatedAuthors: [{ name: 'Mẹ' }, { name: null }],
      meta: { title: 'Giữ hoa tươi lâu' },
    } as unknown as Post)
    expect(view.relatedProducts.map((p) => p.slug)).toEqual(['bo-hong'])
    expect(view.excerpt).toBeNull()
    expect(view.authors).toEqual(['Mẹ'])
    expect(view.seo.title).toBe('Giữ hoa tươi lâu')
  })
})
