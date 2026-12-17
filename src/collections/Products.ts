import { PATH_PREFIX } from '@/features/seo/paths'

import { isEditorOrAdmin } from '../access/isEditorOrAdmin'
import { publishedOnly } from '../access/publishedOnly'
import { moneyField } from '../fields/money'
import { publishWindowFields } from '../fields/publish-window'
import { seoTab } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateOnPublish } from '../hooks/revalidateOnPublish'
import { generatePreviewPath } from '../utilities/generatePreviewPath'

import type { CollectionConfig } from 'payload'

// TODO(manh): confirm the flower and colour lists with Mom (plan Q5). Values are stored, so
// add new options freely, but rename/remove only with a migration.
export const FLOWER_OPTIONS = [
  { label: 'Hoa hồng', value: 'hoa-hong' },
  { label: 'Hoa cúc', value: 'hoa-cuc' },
  { label: 'Lan hồ điệp', value: 'lan-ho-diep' },
  { label: 'Hoa ly', value: 'hoa-ly' },
  { label: 'Hướng dương', value: 'huong-duong' },
  { label: 'Cẩm chướng', value: 'cam-chuong' },
  { label: 'Đồng tiền', value: 'dong-tien' },
  { label: 'Cát tường', value: 'cat-tuong' },
  { label: 'Tulip', value: 'tulip' },
  { label: 'Baby', value: 'baby' },
  { label: 'Khác', value: 'khac' },
]

export const COLOR_OPTIONS = [
  { label: 'Đỏ', value: 'do' },
  { label: 'Hồng', value: 'hong' },
  { label: 'Trắng', value: 'trang' },
  { label: 'Vàng', value: 'vang' },
  { label: 'Cam', value: 'cam' },
  { label: 'Tím', value: 'tim' },
  { label: 'Xanh', value: 'xanh' },
  { label: 'Nhiều màu', value: 'nhieu-mau' },
]

export const SIZE_OPTIONS = [
  { label: 'Nhỏ (S)', value: 'S' },
  { label: 'Vừa (M)', value: 'M' },
  { label: 'Lớn (L)', value: 'L' },
]

const revalidate = revalidateOnPublish({ pathPrefix: PATH_PREFIX.products, tag: 'products' })

export const Products: CollectionConfig<'products'> = {
  slug: 'products',
  labels: { singular: 'Mẫu hoa', plural: 'Mẫu hoa' },
  access: {
    create: isEditorOrAdmin,
    delete: isEditorOrAdmin,
    read: publishedOnly,
    update: isEditorOrAdmin,
  },
  defaultPopulate: {
    name: true,
    slug: true,
    price: true,
    salePrice: true,
    images: true,
    isAvailable: true,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'price', 'isAvailable', 'isFeatured', '_status', 'updatedAt'],
    group: 'Sản phẩm',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'products', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'products', req }),
  },
  versions: {
    drafts: { autosave: { interval: 1000 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Tên mẫu hoa', required: true, maxLength: 120 },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Thông tin',
          fields: [
            {
              type: 'row',
              fields: [
                moneyField('price', { label: 'Giá', required: true }),
                moneyField('salePrice', {
                  label: 'Giá khuyến mãi',
                  description: 'Để trống nếu không giảm giá. Phải thấp hơn giá gốc.',
                  overrides: {
                    validate: (
                      value: unknown,
                      { siblingData }: { siblingData: { price?: number } },
                    ) => {
                      if (value === null || value === undefined) return true
                      if (!Number.isSafeInteger(value) || (value as number) < 0) {
                        return 'Số tiền phải là số nguyên VND, không âm.'
                      }
                      return (
                        !siblingData.price ||
                        (value as number) < siblingData.price ||
                        'Giá khuyến mãi phải thấp hơn giá gốc.'
                      )
                    },
                  },
                }),
              ],
            },
            {
              name: 'priceNote',
              type: 'text',
              label: 'Ghi chú giá',
              admin: { description: 'Ví dụ "Giá có thể thay đổi dịp Tết".' },
            },
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              minRows: 1,
              maxRows: 10,
              label: 'Ảnh',
              admin: { description: 'Ảnh đầu tiên là ảnh chính.' },
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Mô tả ngắn',
              maxLength: 160,
              admin: { description: 'Hiện trên thẻ sản phẩm, tối đa 160 ký tự.' },
            },
            { name: 'description', type: 'richText', label: 'Mô tả chi tiết' },
          ],
        },
        {
          label: 'Phân loại',
          fields: [
            {
              name: 'occasions',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              label: 'Dịp tặng',
              filterOptions: { type: { equals: 'occasion' } },
            },
            {
              name: 'categories',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              label: 'Loại hoa / kiểu dáng',
              filterOptions: { type: { in: ['flower-type', 'style'] } },
            },
            {
              name: 'flowers',
              type: 'select',
              hasMany: true,
              label: 'Các loại hoa trong mẫu',
              options: FLOWER_OPTIONS,
            },
            {
              name: 'colors',
              type: 'select',
              hasMany: true,
              label: 'Màu chủ đạo',
              options: COLOR_OPTIONS,
            },
            { name: 'size', type: 'select', label: 'Kích thước', options: SIZE_OPTIONS },
          ],
        },
        seoTab(),
      ],
    },
    {
      name: 'isAvailable',
      type: 'checkbox',
      label: 'Còn hàng',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      label: 'Nổi bật (hiện ở trang chủ)',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    ...publishWindowFields(),
    slugField({ from: 'name', pathPrefix: PATH_PREFIX.products }),
  ],
  hooks: {
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  },
}
