import type { ProductCardView } from '@/features/catalog/catalog.types'

import { ProductCard } from './ProductCard'

type Props = {
  products: ProductCardView[]
  headingLevel?: 'h2' | 'h3'
  /** Mark the first card's image as LCP when the grid is at the top of the page. */
  priorityFirst?: boolean
  emptyText?: string
}

export function ProductGrid({ products, headingLevel, priorityFirst, emptyText }: Props) {
  if (!products.length)
    return <p className="text-muted-foreground">{emptyText ?? 'Chưa có mẫu hoa nào.'}</p>
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            headingLevel={headingLevel}
            priority={priorityFirst && i === 0}
          />
        </li>
      ))}
    </ul>
  )
}
