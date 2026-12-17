import 'server-only'
import { getSiteSettings } from '@/features/content/site-settings.service'
import { env } from '@/lib/env'
import { logger } from '@/lib/logger'

import { buildMetadata } from './build-metadata'
import { florist } from './json-ld'

import type { SeoInput, SiteSeoDefaults } from './seo.types'
import type { Metadata } from 'next'

/** Site-wide SEO defaults. Never throws: falls back to an empty shop name. */
export async function getSeoDefaults(): Promise<SiteSeoDefaults> {
  const base = {
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    indexable: env.SITE_INDEXABLE,
  }
  try {
    const settings = await getSiteSettings()
    return { ...base, shopName: settings.shopName, defaultOgImageUrl: settings.defaultOgImageUrl }
  } catch (e) {
    logger.warn({ err: e }, 'Could not load site settings for SEO defaults')
    return { ...base, shopName: '', defaultOgImageUrl: null }
  }
}

/** buildMetadata with the site defaults loaded. Use from generateMetadata. */
export async function pageMetadata(input: SeoInput): Promise<Metadata> {
  return buildMetadata(input, await getSeoDefaults())
}

/** Florist JSON-LD for the root layout, or null if settings can't be loaded. */
export async function getFloristJsonLd() {
  try {
    const settings = await getSiteSettings()
    if (!settings.shopName) return null
    return florist(settings, env.NEXT_PUBLIC_SITE_URL)
  } catch (e) {
    logger.warn({ err: e }, 'Could not load site settings for Florist JSON-LD')
    return null
  }
}

export const siteUrl = () => env.NEXT_PUBLIC_SITE_URL
