/**
 * Posts, pages, delivery areas and shop settings: read services, mappers, types.
 *
 * Feature module (vertical slice). See CLAUDE.md §3–4. Server-only services are imported
 * from their own files (e.g. `site-settings.service`) so client code can use this index.
 */
export { FALLBACK_CONTACT, toTelHref, type ContactInfo } from './contact'
export type { SiteSettingsView } from './site-settings.types'
export type { DeliveryAreaView } from './delivery-area.types'
