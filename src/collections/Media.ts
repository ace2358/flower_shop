import path from 'path'
import { fileURLToPath } from 'url'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { anyone } from '../access/anyone'
import { isEditorOrAdmin } from '../access/isEditorOrAdmin'
import { altTextField } from '../fields/alt-text'
import { renameUpload } from '../hooks/renameUpload'

import type { CollectionConfig, ImageSize } from 'payload'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const webp = { format: 'webp', options: { quality: 80 } } as const

/** Sizes from CLAUDE.md §8. All WebP. */
const imageSizes: ImageSize[] = [
  { name: 'thumb', width: 320, formatOptions: webp },
  { name: 'card', width: 640, formatOptions: webp },
  { name: 'large', width: 1280, formatOptions: webp },
  { name: 'og', width: 1200, height: 630, crop: 'center', formatOptions: webp },
]

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Ảnh', plural: 'Thư viện ảnh' },
  folders: true,
  access: {
    create: isEditorOrAdmin,
    delete: isEditorOrAdmin,
    read: anyone,
    update: isEditorOrAdmin,
  },
  hooks: {
    beforeOperation: [renameUpload],
  },
  fields: [
    altTextField(),
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Local disk in dev. Phase 6 switches to Cloudflare R2 via @payloadcms/storage-s3.
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumb',
    focalPoint: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    formatOptions: webp,
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes,
  },
}
