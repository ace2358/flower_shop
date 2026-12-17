import { draftMode } from 'next/headers'
import Link from 'next/link'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { Breadcrumbs } from '@/components/shop/Breadcrumbs'
import { Gallery } from '@/components/shop/Gallery'
import { OrderContact } from '@/components/shop/OrderContact'
import { PriceTag } from '@/components/shop/PriceTag'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { isSellableOn } from '@/features/catalog/catalog.mapper'
import { colorLabels, flowerLabels, sizeLabel } from '@/features/catalog/catalog.options'
import { getProductBySlug, listProducts, listSlugs } from '@/features/catalog/catalog.service'
import { getContactInfoSafe } from '@/features/content/site-settings.service'
import { jsonLd, type BreadcrumbItem } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import { pathFor } from '@/features/seo/paths'
import { getSeoDefaults, pageMetadata } from '@/features/seo/seo.service'
import { absoluteUrl, plainTextFromLexical } from '@/features/seo/seo.text'

import type { Metadata } from 'next'

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await listSlugs('products')).map((slug) => ({ slug }))
}

async function load(params: Args['params']) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  const { isEnabled: draft } = await draftMode()
  return {
    draft,
    path: pathFor('products', decoded),
    product: await getProductBySlug(decoded, draft),
  }
}

export default async function ProductPage({ params }: Args) {
  const { draft, path, product } = await load(params)
  if (!product) return <PayloadRedirects url={path} />

  const primary = product.occasions[0] ?? product.categories[0]
  const crumbs: BreadcrumbItem[] = [
    { name: 'Trang chủ', path: '/' },
    ...(primary ? [{ name: primary.name, path: pathFor('categories', primary.slug) }] : []),
    { name: product.name, path },
  ]
  const linked = [...product.occasions, ...product.categories]
  const [related, contact, seo] = await Promise.all([
    listProducts({ relatedTo: linked.map((c) => c.id), excludeId: product.id, limit: 4 }),
    getContactInfoSafe(),
    getSeoDefaults(),
  ])
  const sellable = isSellableOn(product)
  const details = [
    ['Kích thước', sizeLabel(product.size)],
    ['Loại hoa', flowerLabels(product.flowers).join(', ')],
    ['Màu sắc', colorLabels(product.colors).join(', ')],
  ].filter((row): row is [string, string] => Boolean(row[1]))

  return (
    <div className="container space-y-10 py-4 md:py-8">
      {draft && <LivePreviewListener />}
      <PayloadRedirects disableNotFound url={path} />
      <JsonLd
        data={[
          jsonLd.product(product, {
            url: absoluteUrl(seo.siteUrl, path),
            siteUrl: seo.siteUrl,
            shopName: seo.shopName,
          }),
          jsonLd.breadcrumbs(crumbs, seo.siteUrl),
        ]}
      />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <Gallery images={product.images} name={product.name} />
        <div className="space-y-5">
          <h1 className="text-2xl font-semibold md:text-3xl">{product.name}</h1>
          <PriceTag
            size="lg"
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            note={product.priceNote}
          />
          {!sellable && (
            <p className="rounded-md bg-muted p-3 text-sm">
              Mẫu này đang tạm hết. Nhắn shop để được gợi ý mẫu tương tự nhé.
            </p>
          )}
          {product.shortDescription && <p>{product.shortDescription}</p>}
          <OrderContact contact={contact} productName={product.name} />
          {details.length > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {linked.length > 0 && (
            <nav aria-label="Danh mục của mẫu này">
              <ul className="flex flex-wrap gap-2">
                {linked.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={pathFor('categories', c.slug)}
                      className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:bg-accent"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>

      {product.description && (
        <section aria-labelledby="mo-ta" className="max-w-3xl space-y-3">
          <h2 id="mo-ta" className="text-xl font-semibold">
            Mô tả
          </h2>
          <RichText data={product.description} enableGutter={false} />
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="lien-quan" className="space-y-4">
          <h2 id="lien-quan" className="text-xl font-semibold">
            Có thể bạn cũng thích
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { path, product } = await load(params)
  if (!product) return {}
  return pageMetadata({
    path,
    titles: [product.seo.title, product.name],
    descriptions: [
      product.seo.description,
      product.shortDescription,
      plainTextFromLexical(product.description),
    ],
    images: [product.seo.image, product.images[0]],
  })
}
