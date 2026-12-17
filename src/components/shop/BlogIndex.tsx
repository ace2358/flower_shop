import { BLOG_DESCRIPTION, BLOG_TITLE } from '@/features/content/blog-copy'
import type { PostList as PostListData } from '@/features/content/post.service'
import { PATH_PREFIX } from '@/features/seo/paths'

import { PageLinks } from './PageLinks'
import { PostList } from './PostCard'

/** Blog list page body, shared by /blog and /blog/trang/[n]. */
export function BlogIndex({ data }: { data: PostListData }) {
  return (
    <div className="container space-y-8 py-6 md:py-10">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-2xl font-semibold md:text-3xl">
          {BLOG_TITLE}
          {data.page > 1 && <span className="sr-only"> – trang {data.page}</span>}
        </h1>
        <p className="text-muted-foreground">{BLOG_DESCRIPTION}</p>
      </header>
      {data.posts.length ? (
        <PostList posts={data.posts} headingLevel="h2" />
      ) : (
        <p className="text-muted-foreground">Chưa có bài viết nào.</p>
      )}
      <PageLinks base={PATH_PREFIX.posts} page={data.page} totalPages={data.totalPages} />
    </div>
  )
}
