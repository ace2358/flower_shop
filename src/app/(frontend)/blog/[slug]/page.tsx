import { draftMode } from 'next/headers'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { Breadcrumbs } from '@/components/shop/Breadcrumbs'
import { PostList } from '@/components/shop/PostCard'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { ShopImage } from '@/components/shop/ShopImage'
import { BLOG_TITLE } from '@/features/content/blog-copy'
import { getPostBySlug, listPostSlugs } from '@/features/content/post.service'
import { jsonLd, type BreadcrumbItem } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import { PATH_PREFIX, pathFor } from '@/features/seo/paths'
import { pageMetadata, siteUrl } from '@/features/seo/seo.service'
import { absoluteUrl } from '@/features/seo/seo.text'
import { formatShopDate } from '@/lib/dates'

import type { Metadata } from 'next'

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await listPostSlugs()).map((slug) => ({ slug }))
}

async function load(params: Args['params']) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  const { isEnabled: draft } = await draftMode()
  return { draft, path: pathFor('posts', decoded), post: await getPostBySlug(decoded, draft) }
}

export default async function PostPage({ params }: Args) {
  const { draft, path, post } = await load(params)
  if (!post) return <PayloadRedirects url={path} />

  const crumbs: BreadcrumbItem[] = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Blog', path: PATH_PREFIX.posts },
    { name: post.title, path },
  ]
  const site = siteUrl()

  return (
    <article className="container space-y-8 py-4 md:py-8">
      {draft && <LivePreviewListener />}
      <PayloadRedirects disableNotFound url={path} />
      <JsonLd
        data={[
          jsonLd.article(
            {
              title: post.title,
              url: absoluteUrl(site, path),
              description: post.seo.description || post.excerpt,
              imageUrls: post.heroImage ? [post.heroImage.url] : [],
              datePublished: post.publishedAt,
              dateModified: post.updatedAt,
              authorNames: post.authors,
            },
            site,
          ),
          jsonLd.breadcrumbs(crumbs, site),
        ]}
      />
      <Breadcrumbs items={crumbs} />

      <header className="mx-auto max-w-3xl space-y-3">
        <h1 className="text-2xl font-semibold md:text-4xl">{post.title}</h1>
        <p className="text-sm text-muted-foreground">
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>{formatShopDate(post.publishedAt)}</time>
          )}
          {post.authors.length > 0 && <> · {post.authors.join(', ')}</>}
        </p>
        {post.excerpt && <p className="text-lg text-muted-foreground">{post.excerpt}</p>}
      </header>

      {post.heroImage && (
        <div className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-lg bg-muted">
          <ShopImage image={post.heroImage} sizes="(min-width: 1024px) 896px, 100vw" priority />
        </div>
      )}

      <div className="mx-auto max-w-3xl">
        <RichText data={post.content} enableGutter={false} />
      </div>

      {post.relatedProducts.length > 0 && (
        <section aria-labelledby="mau-goi-y" className="space-y-4">
          <h2 id="mau-goi-y" className="text-xl font-semibold">
            Mẫu hoa gợi ý
          </h2>
          <ProductGrid products={post.relatedProducts} />
        </section>
      )}

      {post.relatedPosts.length > 0 && (
        <section aria-labelledby="doc-them" className="space-y-4">
          <h2 id="doc-them" className="text-xl font-semibold">
            Đọc thêm trên {BLOG_TITLE.toLocaleLowerCase('vi')}
          </h2>
          <PostList posts={post.relatedPosts} />
        </section>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { path, post } = await load(params)
  if (!post) return {}
  return pageMetadata({
    path,
    titles: [post.seo.title, post.title],
    descriptions: [post.seo.description, post.excerpt],
    images: [post.seo.image, post.heroImage],
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  })
}
