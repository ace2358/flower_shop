import type { SiteSetting } from '@/payload-types'

import type { SiteSettingsView } from './site-settings.types'

const orNull = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null)

export function toSiteSettingsView(doc: SiteSetting): SiteSettingsView {
  const { lat, lng } = doc.geo ?? {}
  const bank = doc.bank
  const image = typeof doc.defaultOgImage === 'object' ? doc.defaultOgImage : null
  return {
    shopName: doc.shopName ?? '',
    contact: {
      hotline: orNull(doc.hotline),
      zaloUrl: orNull(doc.zaloUrl),
      messengerUrl: orNull(doc.messengerUrl),
    },
    facebookUrl: orNull(doc.facebookUrl),
    address: orNull(doc.address),
    geo: typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : null,
    openingHours: (doc.openingHours ?? []).map((row) => ({
      days: row.days ?? [],
      opens: row.opens,
      closes: row.closes,
    })),
    bank:
      bank?.bin && bank.accountNo && bank.accountName
        ? { bin: bank.bin, accountNo: bank.accountNo, accountName: bank.accountName }
        : null,
    defaultOgImageUrl: image?.sizes?.og?.url ?? image?.url ?? null,
  }
}
