import type { Block } from 'payload'

/** Real customer words only; no star ratings (no fake reviews, see the SEO rules). */
export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  labels: { singular: 'Cảm nhận khách hàng', plural: 'Cảm nhận khách hàng' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Tiêu đề',
      defaultValue: 'Khách hàng nói gì',
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'Cảm nhận',
      minRows: 1,
      maxRows: 9,
      fields: [
        { name: 'quote', type: 'textarea', label: 'Lời khách', required: true, maxLength: 400 },
        { name: 'name', type: 'text', label: 'Tên khách', required: true },
        { name: 'note', type: 'text', label: 'Ghi chú (vd: khách ở Quận 3)' },
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Ảnh (tuỳ chọn)' },
      ],
    },
  ],
}
