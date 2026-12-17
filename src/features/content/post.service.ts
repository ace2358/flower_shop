import 'server-only'
import { cache } from 'react'

import { getPayloadClient } from '@/lib/payload'

import { toPostCardView, toPostView } from './post.mapper'

import type { PostCardView, PostView } from './post.types'

export const POSTS_PER_PAGE = 12

/** One post by slug. Drafts only in Next draft mode (preview secret already checked). */
export const getPostBySlug = cache(
  async (slug: string, draft = false): Promise<PostView | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug } },
      draft,
      overrideAccess: draft,
      limit: 1,
      pagination: false,
      depth: 2,
    })
    return docs[0] ? toPostView(docs[0]) : null
  },
)

export type PostList = { posts: PostCardView[]; page: number; totalPages: number }

/** Published posts, newest first, optionally in one category. */
export async function listPosts({
  page = 1,
  limit = POSTS_PER_PAGE,
  categoryId,
}: { page?: number; limit?: number; categoryId?: number } = {}): Promise<PostList> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: categoryId ? { categories: { in: [categoryId] } } : undefined,
    overrideAccess: false,
    draft: false,
    sort: '-publishedAt',
    limit,
    page,
    depth: 1,
  })
  return { posts: res.docs.map(toPostCardView), page: res.page ?? page, totalPages: res.totalPages }
}

/** Published post slugs for generateStaticParams. */
export async function listPostSlugs(): Promise<string[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    overrideAccess: false,
    draft: false,
    pagination: false,
    select: { slug: true },
  })
  return docs.map((d) => d.slug).filter((s): s is string => Boolean(s))
}
