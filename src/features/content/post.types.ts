import type { CategoryLinkView, ProductCardView } from '@/features/catalog/catalog.types'
import type { SeoFieldsView } from '@/features/seo/seo.mapper'
import type { Post } from '@/payload-types'

import type { ImageView } from './media.mapper'

export type PostCardView = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  heroImage: ImageView | null
  publishedAt: string | null
}

export type PostView = PostCardView & {
  content: Post['content']
  categories: CategoryLinkView[]
  relatedProducts: ProductCardView[]
  relatedPosts: PostCardView[]
  authors: string[]
  updatedAt: string | null
  seo: SeoFieldsView
}
