import type { Block } from 'payload'

export const ProductGridBlock: Block = {
  slug: 'productGrid',
  interfaceName: 'ProductGridBlock',
  labels: { singular: 'Lưới mẫu hoa', plural: 'Lưới mẫu hoa' },
  fields: [
    { name: 'heading', type: 'text', label: 'Tiêu đề', required: true },
    {
      name: 'source',
      type: 'radio',
      label: 'Lấy mẫu từ',
      defaultValue: 'featured',
      options: [
        { label: 'Mẫu nổi bật', value: 'featured' },
        { label: 'Một danh mục / dịp', value: 'category' },
        { label: 'Tự chọn mẫu', value: 'selected' },
      ],
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Danh mục / dịp',
      required: true,
      admin: { condition: (_, s) => s?.source === 'category' },
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      maxRows: 12,
      label: 'Mẫu hoa',
      required: true,
      admin: { condition: (_, s) => s?.source === 'selected' },
    },
    {
      name: 'limit',
      type: 'number',
      label: 'Số mẫu tối đa',
      defaultValue: 8,
      min: 1,
      max: 24,
      admin: { condition: (_, s) => s?.source !== 'selected' },
    },
  ],
}
