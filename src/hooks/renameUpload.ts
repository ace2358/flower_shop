import { randomBytes } from 'node:crypto'

import { slugify } from '@/lib/slug'

import type { CollectionBeforeOperationHook } from 'payload'

/**
 * SEO-friendly upload filename: slug of the alt text (or the original name) plus a short
 * random suffix so names never collide. Extension is kept; Payload converts to WebP.
 * "IMG_2031.JPG" + alt "Bó hồng đỏ 20 bông" → "bo-hong-do-20-bong-3f9a1c.jpg"
 */
export function buildMediaFilename(
  originalName: string,
  alt?: string | null,
  suffix = randomBytes(3).toString('hex'),
): string {
  const dot = originalName.lastIndexOf('.')
  const ext = dot > 0 ? originalName.slice(dot + 1).toLowerCase() : ''
  const base = dot > 0 ? originalName.slice(0, dot) : originalName
  const stem = (slugify(alt ?? '') || slugify(base) || 'anh').slice(0, 60).replace(/-+$/, '')
  return ext ? `${stem}-${suffix}.${ext}` : `${stem}-${suffix}`
}

export const renameUpload: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if ((operation === 'create' || operation === 'update') && req.file?.name) {
    const data = (args as { data?: { alt?: string } }).data
    req.file.name = buildMediaFilename(req.file.name, data?.alt)
  }
  return args
}
