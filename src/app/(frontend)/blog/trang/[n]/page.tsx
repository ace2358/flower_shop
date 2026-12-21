import { notFound, permanentRedirect } from 'next/navigation'

import { BlogIndex } from '@/components/shop/BlogIndex'
import { BLOG_DESCRIPTION, BLOG_TITLE } from '@/features/content/blog-copy'
import { listPosts } from '@/features/content/post.service'
import { PATH_PREFIX } from '@/features/seo/paths'
import { pageMetadata } from '@/features/seo/seo.service'

import type { Metadata } from 'next'

type Args = { params: Promise<{ n: string }> }

const pageNumber = (n: string) => (/^\d+$/.test(n) ? Number(n) : NaN)

export async function generateStaticParams() {
  const { totalPages } = await listPosts({ page: 1 })
  return Array.from({ length: Math.max(totalPages - 1, 0) }, (_, i) => ({ n: String(i + 2) }))
}

export default async function BlogPagedPage({ params }: Args) {
  const page = pageNumber((await params).n)
  if (page === 1) permanentRedirect(PATH_PREFIX.posts)
  if (!Number.isInteger(page) || page < 1) notFound()
  const data = await listPosts({ page })
  if (page > data.totalPages) notFound()
  return <BlogIndex data={data} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { n } = await params
  return pageMetadata({
    path: `${PATH_PREFIX.posts}/trang/${n}`,
    titles: [`${BLOG_TITLE} – trang ${n}`],
    descriptions: [BLOG_DESCRIPTION],
  })
}
