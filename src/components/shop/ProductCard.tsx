import Link from 'next/link'

import type { ProductCardView } from '@/features/catalog/catalog.types'
import { pathFor } from '@/features/seo/paths'

import { PriceTag } from './PriceTag'
import { ShopImage } from './ShopImage'

type Props = {
  product: ProductCardView
  /** Heading level inside lists (h2 on category pages, h3 under a section heading). */
  headingLevel?: 'h2' | 'h3'
  priority?: boolean
}

export function ProductCard({ product, headingLevel: H = 'h3', priority }: Props) {
  const href = pathFor('products', product.slug)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative aspect-square bg-muted">
        {product.image && (
          <ShopImage
            image={product.image}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            className="transition-transform group-hover:scale-105"
          />
        )}
        {!product.isAvailable && (
          <span className="absolute top-2 left-2 rounded bg-foreground/80 px-2 py-1 text-xs text-background">
            Tạm hết hàng
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <H className="text-sm font-medium leading-snug sm:text-base">
          {/* The whole card is clickable via this link's ::after overlay. */}
          <Link href={href} className="after:absolute after:inset-0 focus-visible:underline">
            {product.name}
          </Link>
        </H>
        <PriceTag
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="mt-auto"
        />
      </div>
    </article>
  )
}
