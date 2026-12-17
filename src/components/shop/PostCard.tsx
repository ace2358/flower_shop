import Link from 'next/link'

import type { PostCardView } from '@/features/content/post.types'
import { pathFor } from '@/features/seo/paths'
import { formatShopDate } from '@/lib/dates'

import { ShopImage } from './ShopImage'

export function PostCard({
  post,
  headingLevel: H = 'h3',
}: {
  post: PostCardView
  headingLevel?: 'h2' | 'h3'
}) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      {post.heroImage && (
        <div className="relative aspect-[16/9] bg-muted">
          <ShopImage image={post.heroImage} sizes="(min-width: 768px) 33vw, 100vw" />
        </div>
      )}
      <div className="space-y-1 p-4">
        <H className="font-medium leading-snug">
          <Link href={pathFor('posts', post.slug)} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </H>
        {post.publishedAt && (
          <p className="text-xs text-muted-foreground">
            <time dateTime={post.publishedAt}>{formatShopDate(post.publishedAt)}</time>
          </p>
        )}
        {post.excerpt && <p className="text-sm text-muted-foreground">{post.excerpt}</p>}
      </div>
    </article>
  )
}

export function PostList({
  posts,
  headingLevel,
}: {
  posts: PostCardView[]
  headingLevel?: 'h2' | 'h3'
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id} className="flex">
          <PostCard post={post} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}
