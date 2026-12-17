import { PATH_PREFIX } from '@/features/seo/paths'

import { isEditorOrAdmin } from '../access/isEditorOrAdmin'
import { publishedOnly } from '../access/publishedOnly'
import { seoTab } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateOnPublish } from '../hooks/revalidateOnPublish'
import { generatePreviewPath } from '../utilities/generatePreviewPath'

import type { CollectionConfig } from 'payload'

export const CATEGORY_TYPES = [
  { label: 'Dịp tặng (sinh nhật, khai trương…)', value: 'occasion' },
  { label: 'Loại hoa (hồng, lan…)', value: 'flower-type' },
  { label: 'Kiểu dáng (bó, giỏ, lẵng…)', value: 'style' },
] as const

const revalidate = revalidateOnPublish({ pathPrefix: PATH_PREFIX.categories, tag: 'categories' })

/**
 * Occasion / flower type / style pages at /hoa/[slug]. The field stays `title` (template
 * code and the search plugin use it); view models expose it as `name`.
 */
export const Categories: CollectionConfig<'categories'> = {
  slug: 'categories',
  labels: { singular: 'Danh mục', plural: 'Danh mục' },
  access: {
    create: isEditorOrAdmin,
    delete: isEditorOrAdmin,
    read: publishedOnly,
    update: isEditorOrAdmin,
  },
  defaultPopulate: { title: true, slug: true, type: true },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'slug', '_status', 'updatedAt'],
    group: 'Sản phẩm',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'categories', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'categories', req }),
  },
  versions: {
    drafts: { autosave: { interval: 1000 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Tên danh mục', required: true },
    {
      name: 'type',
      type: 'select',
      label: 'Loại',
      required: true,
      defaultValue: 'occasion',
      index: true,
      options: [...CATEGORY_TYPES],
      admin: { position: 'sidebar' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Nội dung',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Ảnh đầu trang' },
            {
              name: 'intro',
              type: 'richText',
              label: 'Giới thiệu',
              admin: { description: 'Đoạn mở đầu riêng cho danh mục này (tốt cho SEO).' },
            },
            {
              name: 'faq',
              type: 'array',
              label: 'Câu hỏi thường gặp',
              admin: { initCollapsed: true },
              fields: [
                { name: 'question', type: 'text', label: 'Câu hỏi', required: true },
                { name: 'answer', type: 'textarea', label: 'Trả lời', required: true },
              ],
            },
          ],
        },
        seoTab(),
      ],
    },
    slugField({ from: 'title', pathPrefix: PATH_PREFIX.categories }),
  ],
  hooks: {
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  },
}
