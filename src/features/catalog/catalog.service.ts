import 'server-only'
import { cache } from 'react'

import { getPayloadClient } from '@/lib/payload'

import { toCategoryView, toProductCardView, toProductView } from './catalog.mapper'
import { productWhere, sortForList, type ProductFilter } from './catalog.query'

import type { CategoryView, ProductCardView, ProductView } from './catalog.types'

/** Most products a list shows; the family catalog is small, so lists are not paginated. */
export const PRODUCT_LIST_LIMIT = 48

export const getProductBySlug = cache(
  async (slug: string, draft = false): Promise<ProductView | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'products',
      where: { slug: { equals: slug } },
      draft,
      overrideAccess: draft,
      limit: 1,
      pagination: false,
      depth: 2,
    })
    return docs[0] ? toProductView(docs[0]) : null
  },
)

export const getCategoryBySlug = cache(
  async (slug: string, draft = false): Promise<CategoryView | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      draft,
      overrideAccess: draft,
      limit: 1,
      pagination: false,
      depth: 1,
    })
    return docs[0] ? toCategoryView(docs[0]) : null
  },
)

/** Published products matching the filter, as cards, in list order. */
export async function listProducts(filter: ProductFilter = {}): Promise<ProductCardView[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    where: productWhere(filter),
    overrideAccess: false,
    draft: false,
    pagination: false,
    limit: PRODUCT_LIST_LIMIT,
    depth: 1,
  })
  const sorted = sortForList(docs)
  if (filter.ids) {
    // Editor-picked order wins for hand-selected grids.
    const pos = new Map(filter.ids.map((id, i) => [id, i]))
    sorted.sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0))
  }
  return sorted.slice(0, filter.limit ?? PRODUCT_LIST_LIMIT).map(toProductCardView)
}

/** Published slugs for generateStaticParams. */
export async function listSlugs(collection: 'products' | 'categories'): Promise<string[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection,
    overrideAccess: false,
    draft: false,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((d) => d.slug)
}
