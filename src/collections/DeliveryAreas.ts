import { PATH_PREFIX } from '@/features/seo/paths'

import { isEditorOrAdmin } from '../access/isEditorOrAdmin'
import { publishedOnly } from '../access/publishedOnly'
import { moneyField } from '../fields/money'
import { seoTab } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateOnPublish } from '../hooks/revalidateOnPublish'
import { generatePreviewPath } from '../utilities/generatePreviewPath'

import type { CollectionConfig } from 'payload'

export const validateCutoff = (value: unknown): true | string =>
  (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)) ||
  'Nhập giờ dạng HH:mm, ví dụ 14:00.'

const revalidate = revalidateOnPublish({
  pathPrefix: PATH_PREFIX['delivery-areas'],
  tag: 'delivery-areas',
})

/** Districts the shop delivers to; each has a public page at /giao-hoa/[slug]. */
export const DeliveryAreas: CollectionConfig<'delivery-areas'> = {
  slug: 'delivery-areas',
  labels: { singular: 'Khu vực giao hoa', plural: 'Khu vực giao hoa' },
  access: {
    create: isEditorOrAdmin,
    delete: isEditorOrAdmin,
    read: publishedOnly,
    update: isEditorOrAdmin,
  },
  defaultPopulate: { district: true, slug: true, fee: true, sameDayCutoff: true },
  admin: {
    useAsTitle: 'district',
    defaultColumns: ['district', 'fee', 'sameDayCutoff', 'isActive', '_status'],
    group: 'Bán hàng',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'delivery-areas', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'delivery-areas', req }),
  },
  versions: {
    drafts: { autosave: { interval: 1000 } },
    maxPerDoc: 20,
  },
  fields: [
    {
      name: 'district',
      type: 'text',
      label: 'Quận / huyện',
      required: true,
      unique: true,
      admin: { description: 'Ví dụ "Quận 1", "Bình Thạnh", "TP. Thủ Đức".' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Giao hàng',
          fields: [
            {
              type: 'row',
              fields: [
                moneyField('fee', { label: 'Phí giao', required: true }),
                {
                  name: 'sameDayCutoff',
                  type: 'text',
                  label: 'Giờ chốt giao trong ngày',
                  required: true,
                  defaultValue: '14:00',
                  admin: { description: 'Đặt trước giờ này sẽ được giao trong ngày.' },
                  validate: validateCutoff,
                },
              ],
            },
            {
              name: 'intro',
              type: 'richText',
              label: 'Giới thiệu khu vực',
              admin: {
                description: 'Viết riêng cho từng quận (địa danh, thời gian giao…) để tốt cho SEO.',
              },
            },
          ],
        },
        seoTab(),
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: 'Đang nhận giao',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar', description: 'Bỏ chọn để tạm ngưng giao khu vực này.' },
    },
    slugField({ from: 'district', pathPrefix: PATH_PREFIX['delivery-areas'] }),
  ],
  hooks: {
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  },
}
