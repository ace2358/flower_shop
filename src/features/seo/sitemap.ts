import { absoluteUrl } from './seo.text'

import type { MetadataRoute } from 'next'

/** One public URL for the sitemap, before it is made absolute. */
export type SitemapItem = {
  path: string
  lastModified?: string | null
  /** Image URLs (absolute or site-relative). */
  images?: (string | null | undefined)[]
}

/** Sitemap entries with absolute URLs and image entries; duplicates dropped. Pure. */
export function toSitemap(siteUrl: string, items: SitemapItem[]): MetadataRoute.Sitemap {
  const seen = new Set<string>()
  const out: MetadataRoute.Sitemap = []
  for (const item of items) {
    const url = absoluteUrl(siteUrl, item.path)
    if (seen.has(url)) continue
    seen.add(url)
    const images = [
      ...new Set(
        (item.images ?? [])
          .filter((i): i is string => Boolean(i))
          .map((i) => absoluteUrl(siteUrl, i)),
      ),
    ]
    out.push({
      url,
      ...(item.lastModified ? { lastModified: item.lastModified } : {}),
      ...(images.length ? { images } : {}),
    })
  }
  return out
}

/** Paths kept out of search engines even when the site is indexable. */
export const ROBOTS_DISALLOW = ['/admin', '/api', '/dat-hoa/thanh-cong', '/next/', '/search']

/** robots.txt: everything blocked unless SITE_INDEXABLE=true. Pure. */
export function buildRobots(siteUrl: string, indexable: boolean): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ROBOTS_DISALLOW },
    sitemap: absoluteUrl(siteUrl, '/sitemap.xml'),
  }
}
