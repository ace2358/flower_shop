import 'server-only'
import { unstable_cache } from 'next/cache'

import { isSellableOn } from '@/features/catalog/catalog.mapper'
import { toImageView } from '@/features/content/media.mapper'
import { env } from '@/lib/env'
import { logger } from '@/lib/logger'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

import { pathFor, type RoutedCollection } from './paths'
import { toSitemap, type SitemapItem } from './sitemap'

import type { MetadataRoute } from 'next'

/** Tags revalidated by the collections' publish hooks; any of them refreshes the sitemap. */
export const SITEMAP_TAGS = [
  'products',
  'categories',
  'delivery-areas',
  'posts-sitemap',
  'pages-sitemap',
]

const imageUrl = (m: number | Media | null | undefined) => {
  const v = toImageView(m)
  return v ? (v.sizes.large?.url ?? v.url) : null
}

/** One collection's items; a failure is logged and leaves that section empty. */
async function section(
  collection: RoutedCollection,
  load: () => Promise<SitemapItem[]>,
): Promise<SitemapItem[]> {
  try {
    return await load()
  } catch (err) {
    logger.error({ err, collection }, 'Sitemap section failed')
    return []
  }
}

const published = { _status: { equals: 'published' } } as const

async function loadItems(now: Date): Promise<SitemapItem[]> {
  const payload = await getPayloadClient()
  const base = { overrideAccess: false, draft: false, pagination: false, depth: 1 } as const

  const sections = await Promise.all([
    section('pages', async () => {
      const { docs } = await payload.find({
        ...base,
        collection: 'pages',
        where: published,
        select: { slug: true, updatedAt: true },
      })
      return docs
        .filter((d) => d.slug)
        .map((d) => ({ path: pathFor('pages', d.slug!), lastModified: d.updatedAt }))
    }),
    section('categories', async () => {
      const { docs } = await payload.find({
        ...base,
        collection: 'categories',
        where: published,
        select: { slug: true, updatedAt: true, heroImage: true },
      })
      return docs.map((d) => ({
        path: pathFor('categories', d.slug),
        lastModified: d.updatedAt,
        images: [imageUrl(d.heroImage)],
      }))
    }),
    section('products', async () => {
      const { docs } = await payload.find({
        ...base,
        collection: 'products',
        where: published,
        select: {
          slug: true,
          updatedAt: true,
          images: true,
          availableFrom: true,
          availableTo: true,
        },
      })
      return docs
        .filter((d) => isSellableOn({ ...d, isAvailable: true }, now))
        .map((d) => ({
          path: pathFor('products', d.slug),
          lastModified: d.updatedAt,
          images: (d.images ?? []).map(imageUrl),
        }))
    }),
    section('delivery-areas', async () => {
      const { docs } = await payload.find({
        ...base,
        collection: 'delivery-areas',
        where: { and: [published, { isActive: { equals: true } }] },
        select: { slug: true, updatedAt: true },
      })
      return docs.map((d) => ({
        path: pathFor('delivery-areas', d.slug),
        lastModified: d.updatedAt,
      }))
    }),
    section('posts', async () => {
      const { docs } = await payload.find({
        ...base,
        collection: 'posts',
        where: published,
        select: { slug: true, updatedAt: true, heroImage: true },
      })
      return docs
        .filter((d) => d.slug)
        .map((d) => ({
          path: pathFor('posts', d.slug!),
          lastModified: d.updatedAt,
          images: [imageUrl(d.heroImage)],
        }))
    }),
  ])
  return sections.flat()
}

/** All public URLs with images, cached until a publish hook revalidates one of SITEMAP_TAGS. */
export const getSitemap = unstable_cache(
  async (): Promise<MetadataRoute.Sitemap> =>
    toSitemap(env.NEXT_PUBLIC_SITE_URL, await loadItems(new Date())),
  ['sitemap'],
  { tags: SITEMAP_TAGS, revalidate: 3600 },
)
