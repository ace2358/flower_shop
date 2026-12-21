import { ShopImage } from '@/components/shop/ShopImage'
import { toImageView } from '@/features/content/media.mapper'
import type { TestimonialsBlock as Props } from '@/payload-types'

export function TestimonialsBlock({ heading, items, id }: Props & { id?: string | null }) {
  if (!items?.length) return null
  const headingId = `tm-${id ?? 'block'}`
  return (
    <section aria-labelledby={headingId} className="container space-y-4">
      <h2 id={headingId} className="text-xl font-semibold md:text-2xl">
        {heading}
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((item, i) => {
          const photo = toImageView(item.photo)
          return (
            <li key={item.id ?? i}>
              <figure className="flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-5">
                <blockquote className="flex-1 whitespace-pre-line">“{item.quote}”</blockquote>
                <figcaption className="flex items-center gap-3 text-sm">
                  {photo && (
                    <span className="relative size-10 overflow-hidden rounded-full bg-muted">
                      <ShopImage image={photo} sizes="40px" />
                    </span>
                  )}
                  <span>
                    <span className="font-medium">{item.name}</span>
                    {item.note && <span className="block text-muted-foreground">{item.note}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
