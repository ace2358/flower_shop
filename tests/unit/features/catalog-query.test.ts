import { describe, expect, it } from 'vitest'

import { productWhere, sortForList } from '@/features/catalog/catalog.query'
import type { Product } from '@/payload-types'

const p = (id: number, extra: Partial<Product> = {}) =>
  ({
    id,
    isAvailable: true,
    isFeatured: false,
    createdAt: `2026-12-0${id}T00:00:00Z`,
    ...extra,
  }) as Product

describe('sortForList', () => {
  it('puts sellable before sold out, then featured, then newest', () => {
    const now = new Date('2026-12-17T03:00:00Z')
    const list = [
      p(1),
      p(2, { isAvailable: false, isFeatured: true }),
      p(3, { isFeatured: true }),
      p(4),
      p(5, { availableFrom: '2027-01-20T00:00:00Z' }),
    ]
    expect(sortForList(list, now).map((d) => d.id)).toEqual([3, 4, 1, 2, 5])
  })
})

describe('productWhere', () => {
  it('filters occasions or categories by the category type', () => {
    expect(productWhere({ category: { id: 7, type: 'occasion' } })).toEqual({
      and: [{ occasions: { in: [7] } }],
    })
    expect(productWhere({ category: { id: 8, type: 'flower-type' } })).toEqual({
      and: [{ categories: { in: [8] } }],
    })
  })

  it('combines related, exclude and featured filters', () => {
    expect(productWhere({ relatedTo: [1, 2], excludeId: 5, featured: true })).toEqual({
      and: [
        { isFeatured: { equals: true } },
        { id: { not_equals: 5 } },
        { or: [{ occasions: { in: [1, 2] } }, { categories: { in: [1, 2] } }] },
      ],
    })
  })

  it('returns undefined with no filters', () => {
    expect(productWhere({})).toBeUndefined()
  })
})
