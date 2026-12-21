import type { Block } from 'payload'

export const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'Hỏi đáp (FAQ)', plural: 'Hỏi đáp (FAQ)' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Tiêu đề',
      defaultValue: 'Câu hỏi thường gặp',
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'Câu hỏi',
      minRows: 1,
      fields: [
        { name: 'question', type: 'text', label: 'Câu hỏi', required: true },
        { name: 'answer', type: 'textarea', label: 'Trả lời', required: true },
      ],
    },
  ],
}
