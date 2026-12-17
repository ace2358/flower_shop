import { describe, expect, it } from 'vitest'

import type { ProductView } from '@/features/catalog/catalog.types'
import type { SiteSettingsView } from '@/features/content/site-settings.types'
import { article, breadcrumbs, faq, florist, floristId, product } from '@/features/seo/json-ld'
import { serializeJsonLd } from '@/features/seo/JsonLd'

const siteUrl = 'https://hoa.example.vn'

const settings: SiteSettingsView = {
  shopName: 'Tiệm Hoa',
  contact: { hotline: '0901 234 567', zaloUrl: 'https://zalo.me/0901234567', messengerUrl: null },
  facebookUrl: 'https://facebook.com/tiemhoa',
  address: '12 Lê Lợi, Quận 1',
  geo: { lat: 10.776, lng: 106.7 },
  openingHours: [{ days: ['Mo', 'Tu', 'Su'], opens: '07:00', closes: '21:00' }],
  bank: null,
  defaultOgImageUrl: '/api/media/file/og.webp',
}

const productView: ProductView = {
  id: 1,
  name: 'Bó hồng đỏ',
  slug: 'bo-hong-do',
  price: 450000,
  compareAtPrice: 500000,
  image: null,
  shortDescription: 'Hồng đỏ Đà Lạt',
  isAvailable: true,
  priceNote: null,
  images: [
    {
      url: '/api/media/file/a.webp',
      alt: 'a',
      width: 2000,
      height: 2000,
      sizes: { large: { url: '/api/media/file/a-1280.webp', width: 1280, height: 1280 } },
      focalX: null,
      focalY: null,
    },
  ],
  description: null,
  occasions: [],
  categories: [],
  flowers: [],
  colors: [],
  size: null,
  isFeatured: false,
  availableFrom: null,
  availableTo: null,
  seo: { title: null, description: null, image: null },
  updatedAt: null,
}

describe('florist', () => {
  it('describes the shop from SiteSettings', () => {
    const ld = florist(settings, siteUrl)
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Florist',
      '@id': 'https://hoa.example.vn/#florist',
      name: 'Tiệm Hoa',
      url: 'https://hoa.example.vn/',
      telephone: '0901 234 567',
      image: 'https://hoa.example.vn/api/media/file/og.webp',
      address: { '@type': 'PostalAddress', addressCountry: 'VN' },
      geo: { latitude: 10.776, longitude: 106.7 },
      sameAs: ['https://facebook.com/tiemhoa', 'https://zalo.me/0901234567'],
    })
    expect(ld).toHaveProperty('openingHoursSpecification', [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'https://schema.org/Monday',
          'https://schema.org/Tuesday',
          'https://schema.org/Sunday',
        ],
        opens: '07:00',
        closes: '21:00',
      },
    ])
  })

  it('leaves out fields the shop has not filled in', () => {
    const ld = florist(
      {
        ...settings,
        contact: { hotline: null, zaloUrl: null, messengerUrl: null },
        facebookUrl: null,
        address: null,
        geo: null,
        openingHours: [],
        defaultOgImageUrl: null,
      },
      siteUrl,
    )
    expect(Object.keys(ld).sort()).toEqual(
      ['@context', '@type', '@id', 'name', 'url', 'currenciesAccepted'].sort(),
    )
  })
})

describe('product', () => {
  const url = `${siteUrl}/san-pham/bo-hong-do`

  it('builds Product + Offer with integer VND and the sale price', () => {
    const ld = product(productView, { url, siteUrl, shopName: 'Tiệm Hoa' })
    expect(ld).toMatchObject({
      '@type': 'Product',
      name: 'Bó hồng đỏ',
      sku: 'bo-hong-do',
      image: ['https://hoa.example.vn/api/media/file/a-1280.webp'],
      brand: { '@type': 'Brand', name: 'Tiệm Hoa' },
      offers: {
        '@type': 'Offer',
        price: 450000,
        priceCurrency: 'VND',
        availability: 'https://schema.org/InStock',
        seller: { '@id': floristId(siteUrl) },
      },
    })
  })

  it('is out of stock when unavailable or outside its sale window', () => {
    const off = product({ ...productView, isAvailable: false }, { url, siteUrl, shopName: '' })
    expect(off).toHaveProperty('offers.availability', 'https://schema.org/OutOfStock')
    const later = product(
      { ...productView, availableFrom: '2027-01-20T00:00:00.000Z' },
      { url, siteUrl, shopName: '', now: new Date('2027-01-10T05:00:00.000Z') },
    )
    expect(later).toHaveProperty('offers.availability', 'https://schema.org/OutOfStock')
    expect(off).not.toHaveProperty('brand')
  })
})

describe('breadcrumbs', () => {
  it('numbers items and uses absolute URLs', () => {
    expect(
      breadcrumbs(
        [
          { name: 'Trang chủ', path: '/' },
          { name: 'Hoa sinh nhật', path: '/hoa/sinh-nhat' },
        ],
        siteUrl,
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://hoa.example.vn/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Hoa sinh nhật',
          item: 'https://hoa.example.vn/hoa/sinh-nhat',
        },
      ],
    })
  })
})

describe('faq', () => {
  it('maps questions and answers, skipping blanks', () => {
    const ld = faq([
      { question: 'Giao trong bao lâu?', answer: 'Khoảng 2 giờ.' },
      { question: ' ', answer: 'x' },
    ])
    expect(ld?.mainEntity).toEqual([
      {
        '@type': 'Question',
        name: 'Giao trong bao lâu?',
        acceptedAnswer: { '@type': 'Answer', text: 'Khoảng 2 giờ.' },
      },
    ])
  })

  it('returns null with no questions', () => {
    expect(faq([])).toBeNull()
  })
})

describe('article', () => {
  it('builds a BlogPosting that points at the shop as publisher', () => {
    const ld = article(
      {
        title: 'Cách giữ hoa tươi lâu',
        url: `${siteUrl}/posts/giu-hoa-tuoi`,
        imageUrls: ['/api/media/file/p.webp'],
        datePublished: '2026-12-01T03:00:00.000Z',
        authorNames: ['Mẹ'],
      },
      siteUrl,
    )
    expect(ld).toMatchObject({
      '@type': 'BlogPosting',
      headline: 'Cách giữ hoa tươi lâu',
      image: ['https://hoa.example.vn/api/media/file/p.webp'],
      dateModified: '2026-12-01T03:00:00.000Z',
      author: [{ '@type': 'Person', name: 'Mẹ' }],
      publisher: { '@id': floristId(siteUrl) },
      inLanguage: 'vi',
    })
    expect(ld).not.toHaveProperty('description')
  })
})

describe('serializeJsonLd', () => {
  it('escapes < so content cannot close the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})
