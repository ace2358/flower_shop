import Link from 'next/link'

import { ProductGrid } from '@/components/shop/ProductGrid'
import { listProducts } from '@/features/catalog/catalog.service'
import { pathFor } from '@/features/seo/paths'
import type { ProductGridBlock as Props } from '@/payload-types'

/** Landing block: featured products, one category's products, or a hand-picked list. */
export async function ProductGridBlock({
  heading,
  source,
  category,
  products,
  limit,
  id,
}: Props & { id?: string | null }) {
  const cat = typeof category === 'object' && category ? category : null
  const picked = (products ?? []).map((p) => (typeof p === 'object' ? p.id : p))
  const list =
    source === 'selected'
      ? await listProducts({ ids: picked })
      : source === 'category' && cat
        ? await listProducts({ category: { id: cat.id, type: cat.type }, limit: limit ?? 8 })
        : await listProducts({ featured: true, limit: limit ?? 8 })
  if (!list.length) return null
  const headingId = `pg-${id ?? 'grid'}`

  return (
    <section aria-labelledby={headingId} className="container space-y-4">
      <div className="flex items-end justify-between gap-4">
        <h2 id={headingId} className="text-xl font-semibold md:text-2xl">
          {heading}
        </h2>
        {source === 'category' && cat && (
          <Link
            href={pathFor('categories', cat.slug)}
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-primary hover:underline"
          >
            Xem tất cả<span className="sr-only"> {cat.title}</span> →
          </Link>
        )}
      </div>
      <ProductGrid products={list} />
    </section>
  )
}
