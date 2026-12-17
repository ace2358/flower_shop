import type { ImageView } from '@/features/content/media.mapper'

import {
  absoluteUrl,
  clampDescription,
  clampTitle,
  firstNonEmpty,
  titleWithShopName,
} from './seo.text'

import type { SeoInput, SiteSeoDefaults } from './seo.types'
import type { Metadata } from 'next'

type OgImage = { url: string; width?: number; height?: number; alt?: string }

function pickImage(images: SeoInput['images'], defaults: SiteSeoDefaults): OgImage | null {
  const image = (images ?? []).find((i): i is ImageView => Boolean(i))
  if (image) {
    const og = image.sizes.og
    return {
      url: absoluteUrl(defaults.siteUrl, og?.url ?? image.url),
      width: og?.width ?? image.width ?? undefined,
      height: og?.height ?? image.height ?? undefined,
      alt: image.alt,
    }
  }
  return defaults.defaultOgImageUrl
    ? { url: absoluteUrl(defaults.siteUrl, defaults.defaultOgImageUrl) }
    : null
}

/**
 * Next.js metadata for one page: title (≤ 60), description (≤ 160), canonical, Open Graph,
 * Twitter and robots, with fallbacks for anything the editor left empty. Pure.
 */
export function buildMetadata(input: SeoInput, defaults: SiteSeoDefaults): Metadata {
  const rawTitle = firstNonEmpty(input.titles)
  // Home: the SEO title as written (or the shop name). Elsewhere: "<title> | <shop>" if it fits.
  const title = input.isHome
    ? clampTitle(rawTitle ?? defaults.shopName)
    : titleWithShopName(rawTitle ?? defaults.shopName, defaults.shopName)
  const rawDescription = firstNonEmpty(input.descriptions)
  const description = rawDescription ? clampDescription(rawDescription) : undefined
  const url = absoluteUrl(defaults.siteUrl, input.path)
  const image = pickImage(input.images, defaults)
  const type = input.type ?? 'website'
  const index = defaults.indexable && !input.noindex

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: 'vi_VN',
      siteName: defaults.shopName || undefined,
      title,
      description,
      url,
      images: image ? [image] : undefined,
      ...(type === 'article'
        ? {
            publishedTime: input.publishedTime ?? undefined,
            modifiedTime: input.modifiedTime ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image.url] : undefined,
    },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
  }
}
