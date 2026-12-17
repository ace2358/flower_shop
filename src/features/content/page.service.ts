import 'server-only'
import { cache } from 'react'

import { getPayloadClient } from '@/lib/payload'
import type { Page } from '@/payload-types'

/**
 * One Pages doc by slug. Pages are rendered block by block (blocks own their components),
 * so the doc itself is returned rather than a view model.
 */
export const getPageBySlug = cache(async (slug: string, draft = false): Promise<Page | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    draft,
    overrideAccess: draft,
    limit: 1,
    pagination: false,
  })
  return docs[0] ?? null
})

/** Published page slugs (except home) for generateStaticParams. */
export async function listPageSlugs(): Promise<string[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((d) => d.slug).filter((s): s is string => Boolean(s) && s !== 'home')
}
