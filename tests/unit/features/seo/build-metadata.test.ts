import { describe, expect, it } from 'vitest'

import type { ImageView } from '@/features/content/media.mapper'
import { buildMetadata } from '@/features/seo/build-metadata'
import type { SiteSeoDefaults } from '@/features/seo/seo.types'

const defaults: SiteSeoDefaults = {
  siteUrl: 'https://hoa.example.vn',
  shopName: 'Tiệm Hoa',
  defaultOgImageUrl: '/media/default-og.webp',
  indexable: true,
}

const image: ImageView = {
  url: '/api/media/file/bo-hong.webp',
  alt: 'Bó hồng đỏ',
  width: 2000,
  height: 2000,
  sizes: { og: { url: '/api/media/file/bo-hong-og.webp', width: 1200, height: 630 } },
  focalX: null,
  focalY: null,
}

const longDescription =
  'Bó hồng đỏ 20 bông tươi, gói giấy kraft sang trọng, kèm thiệp viết tay miễn phí. Giao nhanh trong 2 giờ tại TP.HCM, đặt trước 14 giờ để nhận trong ngày. Hoa tươi đảm bảo.'

describe('buildMetadata', () => {
  it('builds title, description, canonical, OG and Twitter for a product', () => {
    const meta = buildMetadata(
      {
        path: '/san-pham/bo-hong-do',
        titles: [null, 'Bó hồng đỏ'],
        descriptions: ['', longDescription],
        images: [null, image],
      },
      defaults,
    )
    expect(meta.title).toEqual({ absolute: 'Bó hồng đỏ | Tiệm Hoa' })
    expect([...(meta.description as string)].length).toBeLessThanOrEqual(160)
    expect(meta.alternates?.canonical).toBe('https://hoa.example.vn/san-pham/bo-hong-do')
    expect(meta.openGraph).toMatchObject({
      type: 'website',
      locale: 'vi_VN',
      siteName: 'Tiệm Hoa',
      url: 'https://hoa.example.vn/san-pham/bo-hong-do',
      images: [
        {
          url: 'https://hoa.example.vn/api/media/file/bo-hong-og.webp',
          width: 1200,
          height: 630,
          alt: 'Bó hồng đỏ',
        },
      ],
    })
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      images: ['https://hoa.example.vn/api/media/file/bo-hong-og.webp'],
    })
    expect(meta.robots).toEqual({ index: true, follow: true })
  })

  it('prefers the SEO meta title and falls back to the default share image', () => {
    const meta = buildMetadata(
      { path: '/hoa/sinh-nhat', titles: ['Hoa sinh nhật đẹp', 'Sinh nhật'], descriptions: [] },
      defaults,
    )
    expect(meta.title).toEqual({ absolute: 'Hoa sinh nhật đẹp | Tiệm Hoa' })
    expect(meta.description).toBeUndefined()
    expect(meta.openGraph?.images).toEqual([
      { url: 'https://hoa.example.vn/media/default-og.webp' },
    ])
  })

  it('uses the shop name alone on the home page', () => {
    const meta = buildMetadata(
      { path: '/', titles: [null], descriptions: [], isHome: true },
      defaults,
    )
    expect(meta.title).toEqual({ absolute: 'Tiệm Hoa' })
    expect(meta.alternates?.canonical).toBe('https://hoa.example.vn/')
  })

  it('adds article times for posts', () => {
    const meta = buildMetadata(
      {
        path: '/posts/cach-giu-hoa-tuoi',
        titles: ['Cách giữ hoa tươi lâu'],
        descriptions: [],
        type: 'article',
        publishedTime: '2026-12-01T03:00:00.000Z',
      },
      defaults,
    )
    expect(meta.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2026-12-01T03:00:00.000Z',
    })
  })

  it('is noindex when the site is not indexable or the page asks for it', () => {
    const input = { path: '/search', titles: ['Tìm kiếm'], descriptions: [] }
    expect(buildMetadata(input, { ...defaults, indexable: false }).robots).toEqual({
      index: false,
      follow: false,
    })
    expect(buildMetadata({ ...input, noindex: true }, defaults).robots).toEqual({
      index: false,
      follow: false,
    })
  })

  it('uses a small Twitter card and no image when nothing is available', () => {
    const meta = buildMetadata(
      { path: '/x', titles: ['X'], descriptions: [] },
      { ...defaults, defaultOgImageUrl: null },
    )
    expect(meta.openGraph?.images).toBeUndefined()
    expect(meta.twitter).toMatchObject({ card: 'summary' })
  })
})
