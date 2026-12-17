import { BlogIndex } from '@/components/shop/BlogIndex'
import { BLOG_DESCRIPTION, BLOG_TITLE } from '@/features/content/blog-copy'
import { listPosts } from '@/features/content/post.service'
import { PATH_PREFIX } from '@/features/seo/paths'
import { pageMetadata } from '@/features/seo/seo.service'

import type { Metadata } from 'next'

export default async function BlogPage() {
  return <BlogIndex data={await listPosts({ page: 1 })} />
}

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    path: PATH_PREFIX.posts,
    titles: [BLOG_TITLE],
    descriptions: [BLOG_DESCRIPTION],
  })
}
