import { toImageView, toImageViews } from '@/features/content/media.mapper'
import { toSeoFieldsView } from '@/features/seo/seo.mapper'
import { toShopDateString } from '@/lib/dates'
import type { Category, Product } from '@/payload-types'

import type { CategoryLinkView, CategoryView, ProductCardView, ProductView } from './catalog.types'

export function toCategoryLinkView(doc: Category): CategoryLinkView {
  return { id: doc.id, name: doc.title, slug: doc.slug, type: doc.type }
}

const toCategoryLinks = (list: (number | Category)[] | null | undefined): CategoryLinkView[] =>
  (list ?? [])
    .filter((c): c is Category => typeof c === 'object' && c !== null)
    .map(toCategoryLinkView)

export function toCategoryView(doc: Category): CategoryView {
  return {
    ...toCategoryLinkView(doc),
    heroImage: toImageView(doc.heroImage),
    intro: doc.intro ?? null,
    faq: (doc.faq ?? []).map(({ question, answer }) => ({ question, answer })),
    seo: toSeoFieldsView(doc.meta),
    updatedAt: doc.updatedAt ?? null,
  }
}

/** Price the customer pays now and the crossed-out original, if on sale. */
export function resolvePrice(doc: Pick<Product, 'price' | 'salePrice'>): {
  price: number
  compareAtPrice: number | null
} {
  const onSale = typeof doc.salePrice === 'number' && doc.salePrice < doc.price
  return onSale
    ? { price: doc.salePrice as number, compareAtPrice: doc.price }
    : { price: doc.price, compareAtPrice: null }
}

export function toProductCardView(doc: Product): ProductCardView {
  return {
    id: doc.id,
    name: doc.name,
    slug: doc.slug,
    ...resolvePrice(doc),
    image: toImageView(doc.images?.[0]),
    shortDescription: doc.shortDescription ?? null,
    isAvailable: doc.isAvailable !== false,
  }
}

export function toProductView(doc: Product): ProductView {
  return {
    ...toProductCardView(doc),
    priceNote: doc.priceNote ?? null,
    images: toImageViews(doc.images),
    description: doc.description ?? null,
    occasions: toCategoryLinks(doc.occasions),
    categories: toCategoryLinks(doc.categories),
    flowers: doc.flowers ?? [],
    colors: doc.colors ?? [],
    size: doc.size ?? null,
    isFeatured: Boolean(doc.isFeatured),
    availableFrom: doc.availableFrom ?? null,
    availableTo: doc.availableTo ?? null,
    seo: toSeoFieldsView(doc.meta),
    updatedAt: doc.updatedAt ?? null,
  }
}

/**
 * Whether a product can be sold on a given day (shop time): available, and inside its
 * optional availableFrom/availableTo window (inclusive, by shop calendar day).
 */
export function isSellableOn(
  doc: Pick<Product, 'isAvailable' | 'availableFrom' | 'availableTo'>,
  date: Date = new Date(),
): boolean {
  if (doc.isAvailable === false) return false
  const day = toShopDateString(date)
  if (doc.availableFrom && day < toShopDateString(new Date(doc.availableFrom))) return false
  if (doc.availableTo && day > toShopDateString(new Date(doc.availableTo))) return false
  return true
}
