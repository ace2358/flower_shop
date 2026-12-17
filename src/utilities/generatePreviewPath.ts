import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { pathFor, type RoutedCollection } from '@/features/seo/paths'

import type { PayloadRequest } from 'payload'

type Props = {
  collection: RoutedCollection
  slug: string
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, slug }: Props) => {
  if (slug === undefined || slug === null) {
    return null
  }

  const encodedParams = new URLSearchParams({
    path: pathFor(collection, slug),
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  return `/next/preview?${encodedParams.toString()}`
}
