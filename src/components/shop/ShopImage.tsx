import Image from 'next/image'

import type { ImageView } from '@/features/content/media.mapper'

type Props = {
  image: ImageView
  /** Responsive `sizes` attribute: how wide the image is shown at each breakpoint. */
  sizes: string
  /** Only for the page's LCP image. */
  priority?: boolean
  className?: string
}

/** next/image for a Media view model: fills its (aspect-ratio) box, honours the focal point. */
export function ShopImage({ image, sizes, priority, className }: Props) {
  const focal =
    image.focalX !== null && image.focalY !== null ? `${image.focalX}% ${image.focalY}%` : undefined
  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill
      sizes={sizes}
      quality={75}
      priority={priority}
      className={`object-cover ${className ?? ''}`}
      style={focal ? { objectPosition: focal } : undefined}
    />
  )
}
