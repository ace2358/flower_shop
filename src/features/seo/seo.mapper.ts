import { toImageView, type ImageView } from '@/features/content/media.mapper'
import type { Media } from '@/payload-types'

/** The SEO tab's fields (`meta`) as a view model, for buildMetadata. */
export type SeoFieldsView = {
  title: string | null
  description: string | null
  image: ImageView | null
}

type MetaGroup =
  | { title?: string | null; description?: string | null; image?: number | Media | null }
  | null
  | undefined

export const toSeoFieldsView = (meta: MetaGroup): SeoFieldsView => ({
  title: meta?.title?.trim() || null,
  description: meta?.description?.trim() || null,
  image: toImageView(meta?.image),
})
