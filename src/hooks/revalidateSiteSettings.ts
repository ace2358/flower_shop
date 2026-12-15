import { revalidatePath, revalidateTag } from 'next/cache'

import { SITE_SETTINGS_TAG } from '@/features/content/site-settings.types'

import type { GlobalAfterChangeHook } from 'payload'

/** Contact info and shop name appear on every page: revalidate everything. */
export const revalidateSiteSettings: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating site settings')
    revalidateTag(SITE_SETTINGS_TAG, 'max')
    revalidatePath('/', 'layout')
  }
  return doc
}
