import { link } from '@/fields/link'

import { revalidateFooter } from './hooks/revalidateFooter'

import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/globals/LinkRowLabel#LinkRowLabel',
        },
      },
    },
    {
      name: 'policies',
      type: 'array',
      label: 'Chính sách',
      admin: {
        description: 'Liên kết chính sách (giao hàng, đổi trả, bảo mật) ở cuối trang.',
        initCollapsed: true,
      },
      fields: [link({ appearances: false })],
      maxRows: 6,
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
