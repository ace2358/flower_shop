import type { TextField } from 'payload'

/** Required image alt text. Describes the image for screen readers and Google. */
export function altTextField(): TextField {
  return {
    name: 'alt',
    type: 'text',
    label: 'Mô tả ảnh (alt)',
    required: true,
    maxLength: 150,
    admin: {
      description:
        'Mô tả ngắn nội dung ảnh, ví dụ "Bó hoa hồng đỏ 20 bông gói giấy kraft". Dùng cho người khiếm thị và Google.',
    },
  }
}
