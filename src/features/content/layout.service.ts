import 'server-only'
import { logger } from '@/lib/logger'
import { getCachedGlobal } from '@/utilities/getGlobals'

import { FALLBACK_CONTACT, type ContactInfo } from './contact'
import { listDeliveryAreasSafe } from './delivery-area.service'
import { toNavLinks, type NavLinkView } from './nav'
import { formatOpeningHours } from './opening-hours'
import { getSiteSettings } from './site-settings.service'

export type LayoutView = {
  shopName: string
  contact: ContactInfo
  address: string | null
  openingHours: string[]
  headerNav: NavLinkView[]
  footerNav: NavLinkView[]
  policies: NavLinkView[]
  districts: { name: string; slug: string }[]
}

async function safe<T>(what: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load()
  } catch (err) {
    logger.warn({ err }, `Could not load ${what} for the layout`)
    return fallback
  }
}

/** Everything the header, footer and contact bar need. Never throws. */
export async function getLayoutData(): Promise<LayoutView> {
  const [settings, header, footer, districts] = await Promise.all([
    safe('site settings', () => getSiteSettings(), null),
    safe('header', () => getCachedGlobal('header', 1)(), null),
    safe('footer', () => getCachedGlobal('footer', 1)(), null),
    listDeliveryAreasSafe(),
  ])
  return {
    shopName: settings?.shopName || 'Tiệm hoa',
    contact: settings?.contact ?? FALLBACK_CONTACT,
    address: settings?.address ?? null,
    openingHours: formatOpeningHours(settings?.openingHours ?? []),
    headerNav: toNavLinks(header?.navItems),
    footerNav: toNavLinks(footer?.navItems),
    policies: toNavLinks(footer?.policies),
    districts: districts.map((d) => ({ name: d.district, slug: d.slug })),
  }
}
