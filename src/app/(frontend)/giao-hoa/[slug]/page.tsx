import { draftMode } from 'next/headers'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { Breadcrumbs } from '@/components/shop/Breadcrumbs'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { listProducts } from '@/features/catalog/catalog.service'
import { getDeliveryAreaBySlug, listDeliveryAreas } from '@/features/content/delivery-area.service'
import type { DeliveryAreaView } from '@/features/content/delivery-area.types'
import { jsonLd, type BreadcrumbItem } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import { pathFor } from '@/features/seo/paths'
import { pageMetadata, siteUrl } from '@/features/seo/seo.service'
import { plainTextFromLexical } from '@/features/seo/seo.text'
import { formatVND } from '@/lib/money'

import type { Metadata } from 'next'

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await listDeliveryAreas()).map((d) => ({ slug: d.slug }))
}

async function load(params: Args['params']) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  const { isEnabled: draft } = await draftMode()
  return {
    draft,
    path: pathFor('delivery-areas', decoded),
    area: await getDeliveryAreaBySlug(decoded, draft),
  }
}

const feeText = (area: DeliveryAreaView) =>
  area.fee > 0 ? `Phí giao ${formatVND(area.fee)}` : 'Miễn phí giao hàng'

export default async function DeliveryAreaPage({ params }: Args) {
  const { draft, path, area } = await load(params)
  if (!area) return <PayloadRedirects url={path} />

  const featured = await listProducts({ featured: true, limit: 8 })
  const products = featured.length ? featured : await listProducts({ limit: 8 })
  const title = `Giao hoa tận nơi ${area.district}`
  const crumbs: BreadcrumbItem[] = [
    { name: 'Trang chủ', path: '/' },
    { name: title, path },
  ]

  return (
    <div className="container space-y-10 py-4 md:py-8">
      {draft && <LivePreviewListener />}
      <PayloadRedirects disableNotFound url={path} />
      <JsonLd data={jsonLd.breadcrumbs(crumbs, siteUrl())} />
      <Breadcrumbs items={crumbs} />

      <header className="space-y-4">
        <h1 className="text-2xl font-semibold md:text-3xl">{title}</h1>
        <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-border p-4">
          <dt className="text-muted-foreground">Phí giao</dt>
          <dd className="font-medium">{area.fee > 0 ? formatVND(area.fee) : 'Miễn phí'}</dd>
          <dt className="text-muted-foreground">Giao trong ngày</dt>
          <dd className="font-medium">Đặt trước {area.sameDayCutoff}</dd>
        </dl>
        {area.intro && (
          <div className="max-w-3xl">
            <RichText data={area.intro} enableGutter={false} />
          </div>
        )}
      </header>

      <section aria-labelledby="mau-noi-bat" className="space-y-4">
        <h2 id="mau-noi-bat" className="text-xl font-semibold">
          Mẫu hoa giao {area.district}
        </h2>
        <ProductGrid products={products} />
      </section>
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { path, area } = await load(params)
  if (!area) return {}
  return pageMetadata({
    path,
    titles: [area.seo.title, `Giao hoa ${area.district}`],
    descriptions: [
      area.seo.description,
      plainTextFromLexical(area.intro),
      `Giao hoa tươi tận nơi ${area.district}, TP.HCM. ${feeText(area)}, đặt trước ${area.sameDayCutoff} để nhận trong ngày. Nhắn Zalo hoặc gọi để đặt nhanh.`,
    ],
    images: [area.seo.image],
  })
}
