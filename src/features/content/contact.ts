/**
 * Shop contact channels shown on every page (ContactBar, error pages).
 *
 * Values come from the SiteSettings global (`site-settings.service.ts`).
 * FALLBACK_CONTACT is used when settings can't be loaded; the UI hides unset channels.
 */
export type ContactInfo = {
  /** Display form, e.g. "0901 234 567" */
  hotline: string | null
  zaloUrl: string | null
  messengerUrl: string | null
}

export const FALLBACK_CONTACT: ContactInfo = {
  hotline: null,
  zaloUrl: null,
  messengerUrl: null,
}

/** "0901 234 567" → "tel:0901234567" */
export const toTelHref = (hotline: string): string => `tel:${hotline.replace(/[^\d+]/g, '')}`
