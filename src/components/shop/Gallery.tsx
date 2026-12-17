'use client'

import { useState } from 'react'

import type { ImageView } from '@/features/content/media.mapper'
import { cn } from '@/utilities/ui'

import { ShopImage } from './ShopImage'

/** Product photos: main image (LCP) and a thumbnail strip to switch between them. */
export function Gallery({ images, name }: { images: ImageView[]; name: string }) {
  const [active, setActive] = useState(0)
  if (!images.length) return <div className="aspect-square rounded-lg bg-muted" />
  const current = images[Math.min(active, images.length - 1)]

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <ShopImage image={current} sizes="(min-width: 768px) 50vw, 100vw" priority={active === 0} />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto" aria-label={`Ảnh của ${name}`}>
          {images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-current={i === active}
                className={cn(
                  'relative block size-16 overflow-hidden rounded-md border-2',
                  i === active ? 'border-primary' : 'border-transparent',
                )}
              >
                <ShopImage image={image} sizes="64px" />
                <span className="sr-only">Xem ảnh {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
