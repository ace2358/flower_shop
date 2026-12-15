import { describe, expect, it } from 'vitest'

import {
  isSellableOn,
  resolvePrice,
  toCategoryView,
  toProductCardView,
  toProductView,
} from '@/features/catalog/catalog.mapper'
import type { Category, Media, Product } from '@/payload-types'

const now = '2026-12-15T00:00:00.000Z'

const media: Media = {
  id: 7,
  alt: 'Bó hồng đỏ',
  url: '/api/media/file/bo-hong-do.webp',
  width: 1600,
  height: 1600,
  sizes: { card: { url: '/api/media/file/bo-hong-do-640.webp', width: 640, height: 640 } },
  createdAt: now,
  updatedAt: now,
}

const occasion: Category = {
  id: 1,
  title: 'Hoa sinh nhật',
  slug: 'hoa-sinh-nhat',
  type: 'occasion',
  faq: [{ id: 'a', question: 'Giao trong ngày?', answer: 'Có, trước 14:00.' }],
  createdAt: now,
  updatedAt: now,
}

const product: Product = {
  id: 10,
  name: 'Bó hồng đỏ 20 bông',
  slug: 'bo-hong-do-20-bong',
  price: 450000,
  salePrice: 390000,
  images: [media, 8],
  occasions: [occasion, 2],
  categories: [],
  flowers: ['hoa-hong'],
  colors: ['do'],
  size: 'M',
  isAvailable: true,
  createdAt: now,
  updatedAt: now,
}

describe('catalog mappers', () => {
  it('resolves sale price and compare-at price', () => {
    expect(resolvePrice({ price: 450000, salePrice: 390000 })).toEqual({
      price: 390000,
      compareAtPrice: 450000,
    })
    expect(resolvePrice({ price: 450000, salePrice: null })).toEqual({
      price: 450000,
      compareAtPrice: null,
    })
    expect(resolvePrice({ price: 450000, salePrice: 500000 })).toEqual({
      price: 450000,
      compareAtPrice: null,
    })
  })

  it('maps a product card with the first image', () => {
    const card = toProductCardView(product)
    expect(card).toMatchObject({
      name: 'Bó hồng đỏ 20 bông',
      price: 390000,
      compareAtPrice: 450000,
    })
    expect(card.image?.alt).toBe('Bó hồng đỏ')
    expect(card.image?.sizes.card?.width).toBe(640)
  })

  it('skips unpopulated relations in the full view', () => {
    const view = toProductView(product)
    expect(view.images).toHaveLength(1)
    expect(view.occasions).toEqual([
      { id: 1, name: 'Hoa sinh nhật', slug: 'hoa-sinh-nhat', type: 'occasion' },
    ])
    expect(view.isFeatured).toBe(false)
  })

  it('maps a category with its FAQ', () => {
    const view = toCategoryView(occasion)
    expect(view.name).toBe('Hoa sinh nhật')
    expect(view.faq).toEqual([{ question: 'Giao trong ngày?', answer: 'Có, trước 14:00.' }])
    expect(view.heroImage).toBeNull()
  })
})

describe('isSellableOn', () => {
  const tet = {
    isAvailable: true,
    availableFrom: '2027-01-24T17:00:00.000Z', // 25/01/2027 in Vietnam
    availableTo: '2027-02-09T17:00:00.000Z', // 10/02/2027 in Vietnam
  }

  it('respects the window in shop days', () => {
    expect(isSellableOn(tet, new Date('2027-01-24T16:59:00Z'))).toBe(false)
    expect(isSellableOn(tet, new Date('2027-01-24T17:00:00Z'))).toBe(true)
    expect(isSellableOn(tet, new Date('2027-02-10T16:59:00Z'))).toBe(true)
    expect(isSellableOn(tet, new Date('2027-02-10T17:00:00Z'))).toBe(false)
  })

  it('is false when out of stock', () => {
    expect(isSellableOn({ isAvailable: false })).toBe(false)
    expect(isSellableOn({ isAvailable: true })).toBe(true)
  })
})
