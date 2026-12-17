import type { RequiredDataFromCollectionSlug } from 'payload'

const textNode = (text: string) => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

/** Home page shown before anyone has created the "home" page in admin (fresh database). */
export const homeStatic: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'home',
  _status: 'published',
  title: 'Trang chủ',
  hero: {
    type: 'lowImpact',
    richText: {
      root: {
        type: 'root',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'heading',
            tag: 'h1',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            children: [textNode('Hoa tươi giao nhanh tại TP.HCM')],
          },
          {
            type: 'paragraph',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            textFormat: 0,
            textStyle: '',
            children: [textNode('Trang chủ đang được cập nhật. Nhắn Zalo hoặc gọi để đặt hoa.')],
          },
        ],
      },
    },
  },
  layout: [],
}
