import { toCategoryLinkView, toProductCardView } from '@/features/catalog/catalog.mapper'
import { toSeoFieldsView } from '@/features/seo/seo.mapper'
import type { Category, Post, Product } from '@/payload-types'

import { toImageView } from './media.mapper'

import type { PostCardView, PostView } from './post.types'

const populated = <T extends object>(list: (number | T)[] | null | undefined): T[] =>
  (list ?? []).filter((x): x is T => typeof x === 'object' && x !== null)

export const toPostCardView = (doc: Post): PostCardView => ({
  id: doc.id,
  title: doc.title,
  slug: doc.slug ?? '',
  excerpt: doc.excerpt?.trim() || null,
  heroImage: toImageView(doc.heroImage),
  publishedAt: doc.publishedAt ?? null,
})

export const toPostView = (doc: Post): PostView => ({
  ...toPostCardView(doc),
  content: doc.content,
  categories: populated<Category>(doc.categories).map(toCategoryLinkView),
  // Only published products come back populated for the public; drafts stay ids and drop out.
  relatedProducts: populated<Product>(doc.relatedProducts).map(toProductCardView),
  relatedPosts: populated<Post>(doc.relatedPosts).map(toPostCardView),
  authors: (doc.populatedAuthors ?? [])
    .map((a) => a.name?.trim())
    .filter((n): n is string => Boolean(n)),
  updatedAt: doc.updatedAt ?? null,
  seo: toSeoFieldsView(doc.meta),
})
