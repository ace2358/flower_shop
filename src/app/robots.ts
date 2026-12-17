// Must live at the app root: Next only serves robots.ts from there (not inside a route group).
import { buildRobots } from '@/features/seo/sitemap'
import { env } from '@/lib/env'

import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(env.NEXT_PUBLIC_SITE_URL, env.SITE_INDEXABLE)
}
