import { draftMode } from 'next/headers'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { Breadcrumbs } from '@/components/shop/Breadcrumbs'
import { Faq } from '@/components/shop/Faq'
import { PostList } from '@/components/shop/PostCard'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { ShopImage } from '@/components/shop/ShopImage'
import { getCategoryBySlug, listProducts, listSlugs } from '@/features/catalog/catalog.service'
import { listPosts } from '@/features/content/post.service'
import { jsonLd, type BreadcrumbItem } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import { pathFor } from '@/features/seo/paths'
import { pageMetadata, siteUrl } from '@/features/seo/seo.service'
import { plainTextFromLexical } from '@/features/seo/seo.text'

import type { Metadata } from 'next'

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await listSlugs('categories')).map((slug) => ({ slug }))
}

async function load(params: Args['params']) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  const { isEnabled: draft } = await draftMode()
  return {
    draft,
    path: pathFor('categories', decoded),
    category: await getCategoryBySlug(decoded, draft),
  }
}

export default async function CategoryPage({ params }: Args) {
  const { draft, path, category } = await load(params)
  if (!category) return <PayloadRedirects url={path} />

  const [products, { posts }] = await Promise.all([
    listProducts({ category: { id: category.id, type: category.type } }),
    listPosts({ categoryId: category.id, limit: 3 }),
  ])
  const crumbs: BreadcrumbItem[] = [
    { name: 'Trang chủ', path: '/' },
    { name: category.name, path },
  ]

  return (
    <div className="container space-y-10 py-4 md:py-8">
      {draft && <LivePreviewListener />}
      <PayloadRedirects disableNotFound url={path} />
      <JsonLd data={[jsonLd.breadcrumbs(crumbs, siteUrl()), jsonLd.faq(category.faq)]} />
      <Breadcrumbs items={crumbs} />

      <header className="space-y-4">
        {category.heroImage && (
          <div className="relative aspect-[3/1] overflow-hidden rounded-lg bg-muted">
            <ShopImage image={category.heroImage} sizes="100vw" priority />
          </div>
        )}
        <h1 className="text-2xl font-semibold md:text-3xl">{category.name}</h1>
        {category.intro && (
          <div className="max-w-3xl">
            <RichText data={category.intro} enableGutter={false} />
          </div>
        )}
      </header>

      <section aria-labelledby="mau-hoa" className="space-y-4">
        <h2 id="mau-hoa" className="text-xl font-semibold">
          Các mẫu đang có
        </h2>
        <ProductGrid
          products={products}
          priorityFirst={!category.heroImage}
          emptyText="Shop đang cập nhật mẫu cho mục này. Nhắn Zalo để được tư vấn mẫu phù hợp nhé."
        />
      </section>

      <Faq items={category.faq} />

      {posts.length > 0 && (
        <section aria-labelledby="bai-viet" className="space-y-4">
          <h2 id="bai-viet" className="text-xl font-semibold">
            Bài viết liên quan
          </h2>
          <PostList posts={posts} />
        </section>
      )}
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { path, category } = await load(params)
  if (!category) return {}
  return pageMetadata({
    path,
    titles: [category.seo.title, category.name],
    descriptions: [category.seo.description, plainTextFromLexical(category.intro)],
    images: [category.seo.image, category.heroImage],
  })
}
