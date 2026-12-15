import { isAdminFieldLevel } from '@/access/isAdmin'
import { isEditorOrAdmin } from '@/access/isEditorOrAdmin'
import { revalidateSiteSettings } from '@/hooks/revalidateSiteSettings'

import type { GlobalConfig } from 'payload'

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/
const validateTime = (value: unknown) =>
  !value || (typeof value === 'string' && HHMM.test(value)) || 'Nhập giờ dạng HH:mm, ví dụ 07:30.'

const validateUrl = (value: unknown) => {
  if (!value) return true
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' || 'Đường dẫn phải bắt đầu bằng https://'
  } catch {
    return 'Đường dẫn không hợp lệ.'
  }
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Thông tin shop',
  access: {
    read: () => true,
    update: isEditorOrAdmin,
  },
  admin: {
    description: 'Tên shop, liên hệ, địa chỉ, giờ mở cửa và tài khoản ngân hàng cho VietQR.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Chung',
          fields: [
            { name: 'shopName', type: 'text', label: 'Tên shop', required: true },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Ảnh chia sẻ mặc định',
            },
          ],
        },
        {
          label: 'Liên hệ',
          fields: [
            {
              name: 'hotline',
              type: 'text',
              label: 'Hotline',
              admin: { description: 'Ví dụ 0901 234 567' },
              validate: (value: unknown) =>
                !value ||
                /^(0|\+84)\d{9}$/.test(String(value).replace(/[\s.]/g, '')) ||
                'Số điện thoại chưa đúng, ví dụ 0901 234 567.',
            },
            {
              name: 'zaloUrl',
              type: 'text',
              label: 'Link Zalo',
              admin: { description: 'https://zalo.me/…' },
              validate: validateUrl,
            },
            {
              name: 'messengerUrl',
              type: 'text',
              label: 'Link Messenger',
              admin: { description: 'https://m.me/…' },
              validate: validateUrl,
            },
            { name: 'facebookUrl', type: 'text', label: 'Trang Facebook', validate: validateUrl },
          ],
        },
        {
          label: 'Địa chỉ & giờ mở cửa',
          fields: [
            { name: 'address', type: 'textarea', label: 'Địa chỉ' },
            {
              name: 'geo',
              type: 'group',
              label: 'Toạ độ (cho Google)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'lat', type: 'number', label: 'Vĩ độ', min: -90, max: 90 },
                    { name: 'lng', type: 'number', label: 'Kinh độ', min: -180, max: 180 },
                  ],
                },
              ],
            },
            {
              name: 'openingHours',
              type: 'array',
              label: 'Giờ mở cửa',
              fields: [
                {
                  name: 'days',
                  type: 'select',
                  label: 'Ngày',
                  hasMany: true,
                  required: true,
                  options: [
                    { label: 'Thứ 2', value: 'Mo' },
                    { label: 'Thứ 3', value: 'Tu' },
                    { label: 'Thứ 4', value: 'We' },
                    { label: 'Thứ 5', value: 'Th' },
                    { label: 'Thứ 6', value: 'Fr' },
                    { label: 'Thứ 7', value: 'Sa' },
                    { label: 'Chủ nhật', value: 'Su' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'opens',
                      type: 'text',
                      label: 'Mở',
                      required: true,
                      validate: validateTime,
                    },
                    {
                      name: 'closes',
                      type: 'text',
                      label: 'Đóng',
                      required: true,
                      validate: validateTime,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Ngân hàng (VietQR)',
          fields: [
            {
              name: 'bank',
              type: 'group',
              label: false,
              access: { update: isAdminFieldLevel },
              admin: { description: 'Chỉ quản trị viên được sửa.' },
              fields: [
                {
                  name: 'bin',
                  type: 'text',
                  label: 'Mã BIN ngân hàng',
                  admin: { description: 'Ví dụ 970436 (Vietcombank)' },
                  validate: (v: unknown) =>
                    !v || /^\d{6}$/.test(String(v)) || 'Mã BIN gồm 6 chữ số.',
                },
                {
                  name: 'accountNo',
                  type: 'text',
                  label: 'Số tài khoản',
                  validate: (v: unknown) =>
                    !v || /^\d{6,19}$/.test(String(v)) || 'Số tài khoản chỉ gồm chữ số.',
                },
                {
                  name: 'accountName',
                  type: 'text',
                  label: 'Tên chủ tài khoản',
                  admin: { description: 'Viết hoa không dấu, ví dụ NGUYEN VAN A' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
}
