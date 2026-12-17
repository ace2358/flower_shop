import { formatVND } from '@/lib/money'
import { cn } from '@/utilities/ui'

type Props = {
  price: number
  compareAtPrice?: number | null
  note?: string | null
  size?: 'sm' | 'lg'
  className?: string
}

/** Current price, the struck-through original when on sale, and an optional note. */
export function PriceTag({ price, compareAtPrice, note, size = 'sm', className }: Props) {
  const onSale = typeof compareAtPrice === 'number' && compareAtPrice > price
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cn('font-semibold text-primary', size === 'lg' ? 'text-2xl' : 'text-base')}>
        {onSale && <span className="sr-only">Giá khuyến mãi: </span>}
        {formatVND(price)}
      </span>
      {onSale && (
        <s className="text-sm text-muted-foreground">
          <span className="sr-only">Giá gốc: </span>
          {formatVND(compareAtPrice)}
        </s>
      )}
      {note && <span className="w-full text-sm text-muted-foreground">{note}</span>}
    </p>
  )
}
