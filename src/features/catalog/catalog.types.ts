import type { ImageView } from '@/features/content/media.mapper'
import type { SeoFieldsView } from '@/features/seo/seo.mapper'
import type { Category, Product } from '@/payload-types'

export type CategoryType = Category['type']

export type CategoryLinkView = { id: number; name: string; slug: string; type: CategoryType }

export type FaqItemView = { question: string; answer: string }

export type CategoryView = CategoryLinkView & {
  heroImage: ImageView | null
  intro: Category['intro'] | null
  faq: FaqItemView[]
  seo: SeoFieldsView
  updatedAt: string | null
}

export type ProductCardView = {
  id: number
  name: string
  slug: string
  /** What the customer pays now: sale price if set, otherwise price. Integer VND. */
  price: number
  /** Original price when on sale, else null. Integer VND. */
  compareAtPrice: number | null
  image: ImageView | null
  shortDescription: string | null
  isAvailable: boolean
}

export type ProductView = ProductCardView & {
  priceNote: string | null
  images: ImageView[]
  description: Product['description'] | null
  occasions: CategoryLinkView[]
  categories: CategoryLinkView[]
  flowers: NonNullable<Product['flowers']>
  colors: NonNullable<Product['colors']>
  size: Product['size'] | null
  isFeatured: boolean
  availableFrom: string | null
  availableTo: string | null
  seo: SeoFieldsView
  updatedAt: string | null
}
