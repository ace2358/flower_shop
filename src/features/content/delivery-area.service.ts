import 'server-only'
import { cache } from 'react'

import { logger } from '@/lib/logger'
import { getPayloadClient } from '@/lib/payload'

import { toDeliveryAreaView } from './delivery-area.mapper'

import type { DeliveryAreaView } from './delivery-area.types'

export const getDeliveryAreaBySlug = cache(
  async (slug: string, draft = false): Promise<DeliveryAreaView | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'delivery-areas',
      where: draft
        ? { slug: { equals: slug } }
        : { and: [{ slug: { equals: slug } }, { isActive: { equals: true } }] },
      draft,
      overrideAccess: draft,
      limit: 1,
      pagination: false,
      depth: 1,
    })
    return docs[0] ? toDeliveryAreaView(docs[0]) : null
  },
)

/** Active, published districts by name (footer links, static params). */
export const listDeliveryAreas = cache(async (): Promise<DeliveryAreaView[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'delivery-areas',
    where: { isActive: { equals: true } },
    overrideAccess: false,
    draft: false,
    pagination: false,
    sort: 'district',
    depth: 0,
  })
  return docs.map(toDeliveryAreaView)
})

/** For the layout: never throws, logs and returns [] on failure. */
export async function listDeliveryAreasSafe(): Promise<DeliveryAreaView[]> {
  try {
    return await listDeliveryAreas()
  } catch (err) {
    logger.warn({ err }, 'Could not load delivery areas for the footer')
    return []
  }
}
