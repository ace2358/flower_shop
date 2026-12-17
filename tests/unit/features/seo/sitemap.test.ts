import { describe, expect, it } from 'vitest'

import { buildRobots, toSitemap } from '@/features/seo/sitemap'

const site = 'https://hoa.example.vn'

describe('toSitemap', () => {
  it('makes URLs and images absolute and keeps lastModified', () => {
    expect(
      toSitemap(site, [
        {
          path: '/san-pham/bo-hong',
          lastModified: '2026-12-01T00:00:00.000Z',
          images: ['/api/media/file/a.webp', null, 'https://cdn.example.vn/b.webp'],
        },
        { path: '/' },
      ]),
    ).toEqual([
      {
        url: 'https://hoa.example.vn/san-pham/bo-hong',
        lastModified: '2026-12-01T00:00:00.000Z',
        images: ['https://hoa.example.vn/api/media/file/a.webp', 'https://cdn.example.vn/b.webp'],
      },
      { url: 'https://hoa.example.vn/' },
    ])
  })

  it('drops duplicate URLs and duplicate images', () => {
    const out = toSitemap(site, [
      { path: '/hoa/sinh-nhat', images: ['/a.webp', '/a.webp'] },
      { path: '/hoa/sinh-nhat/' },
    ])
    expect(out).toEqual([
      { url: 'https://hoa.example.vn/hoa/sinh-nhat', images: ['https://hoa.example.vn/a.webp'] },
    ])
  })
})

describe('buildRobots', () => {
  it('blocks everything when the site is not indexable', () => {
    expect(buildRobots(site, false)).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })

  it('allows the site, blocks admin/api/success/preview/search, and links the sitemap', () => {
    const robots = buildRobots(site, true)
    expect(robots.sitemap).toBe('https://hoa.example.vn/sitemap.xml')
    expect(robots.rules).toMatchObject({
      allow: '/',
      disallow: expect.arrayContaining([
        '/admin',
        '/api',
        '/dat-hoa/thanh-cong',
        '/next/',
        '/search',
      ]),
    })
  })
})
