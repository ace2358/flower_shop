/**
 * Shop contact channels shown on every page (ContactBar, error pages).
 *
 * TODO(manh): replace with the SiteSettings global in Phase 2 (hotline, zaloUrl,
 * messengerUrl). Real values are an open question (CLAUDE.md §13), so they are empty
 * for now and the UI hides any channel that is not set.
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
