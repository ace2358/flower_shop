import { isAdmin } from '../access/isAdmin'
import { isEditorOrAdmin } from '../access/isEditorOrAdmin'
import { moneyField } from '../fields/money'
import { generateOrderCode, prepareOrder } from '../hooks/orderHooks'

import type { CollectionConfig } from 'payload'

// TODO(manh): confirm delivery time slots (plan Q6).
export const TIME_SLOTS = [
  { label: '08:00 – 10:00', value: '08-10' },
  { label: '10:00 – 12:00', value: '10-12' },
  { label: '12:00 – 14:00', value: '12-14' },
  { label: '14:00 – 16:00', value: '14-16' },
  { label: '16:00 – 18:00', value: '16-18' },
  { label: '18:00 – 20:00', value: '18-20' },
]

export const ORDER_STATUSES = [
  { label: 'Mới', value: 'new' },
  { label: 'Đã xác nhận', value: 'confirmed' },
  { label: 'Đã thanh toán', value: 'paid' },
  { label: 'Đang giao', value: 'delivering' },
  { label: 'Hoàn thành', value: 'done' },
  { label: 'Đã huỷ', value: 'cancelled' },
]

const phoneField = (name: string, label: string) =>
  ({
    name,
    type: 'text',
    label,
    required: true,
    admin: { description: 'Lưu dạng 0xxxxxxxxx' },
    validate: (value: unknown) =>
      (typeof value === 'string' && /^(\+?84|0)[\d\s.\-]{8,13}$/.test(value.trim())) ||
      'Số điện thoại chưa đúng, ví dụ 0901 234 567.',
  }) as const

/**
 * Orders are private: never publicly readable, never created over the public API. The
 * website creates them through the order Server Action (Phase 5); staff can also enter
 * phone/Zalo orders in the admin.
 */
export const Orders: CollectionConfig<'orders'> = {
  slug: 'orders',
  labels: { singular: 'Đơn hàng', plural: 'Đơn hàng' },
  access: {
    create: isEditorOrAdmin,
    read: isEditorOrAdmin,
    update: isEditorOrAdmin,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'customerName', 'deliveryDate', 'timeSlot', 'status', 'total'],
    group: 'Bán hàng',
    listSearchableFields: ['code', 'customerName', 'customerPhone', 'recipientName'],
  },
  defaultSort: '-createdAt',
  hooks: {
    beforeChange: [generateOrderCode, prepareOrder],
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      label: 'Mã đơn',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Tự tạo khi lưu, ví dụ HOA-2702-0001.',
      },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Trạng thái',
      required: true,
      defaultValue: 'new',
      index: true,
      options: ORDER_STATUSES,
      admin: { position: 'sidebar' },
    },
    {
      name: 'paymentMethod',
      type: 'select',
      label: 'Thanh toán',
      required: true,
      defaultValue: 'vietqr',
      options: [
        { label: 'Chuyển khoản (VietQR)', value: 'vietqr' },
        { label: 'Tiền mặt khi giao (COD)', value: 'cod' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hoa đặt',
          fields: [
            {
              name: 'items',
              type: 'array',
              label: 'Sản phẩm',
              required: true,
              minRows: 1,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'product',
                      type: 'relationship',
                      relationTo: 'products',
                      label: 'Mẫu hoa',
                    },
                    {
                      name: 'qty',
                      type: 'number',
                      label: 'SL',
                      required: true,
                      defaultValue: 1,
                      min: 1,
                      max: 99,
                      admin: { step: 1, width: '80px' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'nameSnapshot',
                      type: 'text',
                      label: 'Tên lúc đặt',
                      admin: { description: 'Tự điền từ mẫu hoa nếu để trống.' },
                    },
                    moneyField('priceSnapshot', {
                      label: 'Giá lúc đặt',
                      description: 'Tự điền giá hiện tại nếu để trống.',
                    }),
                  ],
                },
                { name: 'note', type: 'text', label: 'Ghi chú' },
              ],
            },
            {
              type: 'row',
              fields: [
                moneyField('subtotal', {
                  label: 'Tạm tính',
                  overrides: { admin: { readOnly: true } },
                }),
                moneyField('deliveryFee', {
                  label: 'Phí giao',
                  description: 'Lấy theo khu vực nếu để trống.',
                }),
                moneyField('total', {
                  label: 'Tổng cộng',
                  overrides: { admin: { readOnly: true } },
                }),
              ],
            },
          ],
        },
        {
          label: 'Người đặt & người nhận',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'customerName', type: 'text', label: 'Người đặt', required: true },
                phoneField('customerPhone', 'SĐT người đặt'),
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'recipientName', type: 'text', label: 'Người nhận', required: true },
                phoneField('recipientPhone', 'SĐT người nhận'),
              ],
            },
            { name: 'address', type: 'textarea', label: 'Địa chỉ giao', required: true },
            {
              name: 'deliveryArea',
              type: 'relationship',
              relationTo: 'delivery-areas',
              label: 'Khu vực',
              required: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'deliveryDate',
                  type: 'date',
                  label: 'Ngày giao',
                  required: true,
                  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
                },
                {
                  name: 'timeSlot',
                  type: 'select',
                  label: 'Khung giờ',
                  required: true,
                  options: TIME_SLOTS,
                },
              ],
            },
            { name: 'cardMessage', type: 'textarea', label: 'Lời nhắn trên thiệp', maxLength: 300 },
          ],
        },
        {
          label: 'Nội bộ',
          fields: [
            {
              name: 'internalNote',
              type: 'textarea',
              label: 'Ghi chú nội bộ',
              admin: { description: 'Khách không thấy ghi chú này.' },
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
}
