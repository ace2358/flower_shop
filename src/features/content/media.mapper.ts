import type { Media } from '@/payload-types'

export type ImageSizeName = 'thumb' | 'card' | 'large' | 'og'

export type ImageView = {
  url: string
  alt: string
  width: number | null
  height: number | null
  /** Resized variants that exist, by name. */
  sizes: Partial<Record<ImageSizeName, { url: string; width: number; height: number }>>
  focalX: number | null
  focalY: number | null
}

/** Media doc → image view model. Returns null for unpopulated (id-only) relations. */
export function toImageView(media: number | Media | null | undefined): ImageView | null {
  if (!media || typeof media !== 'object' || !media.url) return null
  const sizes: ImageView['sizes'] = {}
  for (const name of ['thumb', 'card', 'large', 'og'] as const) {
    const s = media.sizes?.[name]
    if (s?.url && s.width && s.height)
      sizes[name] = { url: s.url, width: s.width, height: s.height }
  }
  return {
    url: media.url,
    alt: media.alt,
    width: media.width ?? null,
    height: media.height ?? null,
    sizes,
    focalX: media.focalX ?? null,
    focalY: media.focalY ?? null,
  }
}

export const toImageViews = (list: (number | Media)[] | null | undefined): ImageView[] =>
  (list ?? []).map(toImageView).filter((x): x is ImageView => x !== null)
