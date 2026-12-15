import type { ContactInfo } from './contact'

export const SITE_SETTINGS_TAG = 'global_site-settings'

export type OpeningHoursView = { days: string[]; opens: string; closes: string }

export type SiteSettingsView = {
  shopName: string
  contact: ContactInfo
  facebookUrl: string | null
  address: string | null
  geo: { lat: number; lng: number } | null
  openingHours: OpeningHoursView[]
  bank: { bin: string; accountNo: string; accountName: string } | null
  defaultOgImageUrl: string | null
}
