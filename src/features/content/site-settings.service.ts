import 'server-only'
import { unstable_cache } from 'next/cache'

import { logger } from '@/lib/logger'
import { getPayloadClient } from '@/lib/payload'

import { FALLBACK_CONTACT, type ContactInfo } from './contact'
import { toSiteSettingsView } from './site-settings.mapper'
import { SITE_SETTINGS_TAG, type SiteSettingsView } from './site-settings.types'

/** Shop settings for every page. Cached across requests; revalidated on save. */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsView> => {
    const payload = await getPayloadClient()
    const doc = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    return toSiteSettingsView(doc)
  },
  ['site-settings'],
  { tags: [SITE_SETTINGS_TAG] },
)

/** Contact links for error/404 pages: never throws, falls back to "no links". */
export async function getContactInfoSafe(): Promise<ContactInfo> {
  try {
    return (await getSiteSettings()).contact
  } catch (e) {
    logger.warn({ err: e }, 'Could not load site settings for contact links')
    return FALLBACK_CONTACT
  }
}
