/** Pure query helpers for catalog lists (unit-tested; used by catalog.service). */
import type { Product } from '@/payload-types'

import { isSellableOn } from './catalog.mapper'

import type { CategoryType } from './catalog.types'
import type { Where } from 'payload'

export type ProductFilter = {
  /** Category id; matched against occasions or categories depending on its type. */
  category?: { id: number; type: CategoryType }
  featured?: boolean
  ids?: number[]
  /** Exclude a product (e.g. the one being viewed). */
  excludeId?: number
  /** Products sharing any of these occasions/categories ("you may also like"). */
  relatedTo?: number[]
  limit?: number
}

/** Order for lists: sellable today first, then featured, then newest. Pure. */
export function sortForList(docs: Product[], now: Date = new Date()): Product[] {
  const rank = (d: Product) => (isSellableOn(d, now) ? 0 : 2) + (d.isFeatured ? 0 : 1)
  return [...docs].sort(
    (a, b) => rank(a) - rank(b) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  )
}

export function productWhere(filter: ProductFilter): Where | undefined {
  const and: Where[] = []
  if (filter.category) {
    const field = filter.category.type === 'occasion' ? 'occasions' : 'categories'
    and.push({ [field]: { in: [filter.category.id] } })
  }
  if (filter.featured) and.push({ isFeatured: { equals: true } })
  if (filter.ids) and.push({ id: { in: filter.ids } })
  if (filter.excludeId) and.push({ id: { not_equals: filter.excludeId } })
  if (filter.relatedTo?.length)
    and.push({
      or: [{ occasions: { in: filter.relatedTo } }, { categories: { in: filter.relatedTo } }],
    })
  return and.length ? { and } : undefined
}
