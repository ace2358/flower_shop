import { env } from '@/lib/env'
import { createProxyHandler } from '@/lib/proxy-handler'

/** Next 16 "proxy" (formerly middleware). Logic lives in lib/proxy-handler.ts. */
export const proxy = createProxyHandler({
  noindex: !env.SITE_INDEXABLE,
  basicAuth: env.SITE_ENV === 'staging' ? env.STAGING_BASIC_AUTH : undefined,
})

export const config = {
  // Skip static assets and files with an extension (images, robots.txt, sitemap.xml…).
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)'],
}
