import { getSitemap } from '@/features/seo/sitemap.service'

import type { MetadataRoute } from 'next'

// Rebuilt on publish via cache tags; hourly as a safety net (publish windows, failures).
export const revalidate = 3600

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemap()
}
