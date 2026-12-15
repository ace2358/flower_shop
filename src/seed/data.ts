/**
 * Sample shop data for development. Placeholders only: real districts, fees, prices and
 * contact details come from Manh (docs/plans/phase-2.md, open questions).
 */
import type { Product } from '@/payload-types'

export const OCCASIONS = [
  {
    title: 'Hoa sinh nhật',
    slug: 'hoa-sinh-nhat',
    intro: 'Bó hoa, giỏ hoa tặng sinh nhật người thân, bạn bè, đồng nghiệp.',
  },
  {
    title: 'Hoa khai trương',
    slug: 'hoa-khai-truong',
    intro: 'Kệ hoa, lẵng hoa chúc mừng khai trương hồng phát.',
  },
  {
    title: 'Hoa tình yêu',
    slug: 'hoa-tinh-yeu',
    intro: 'Hoa hồng và các mẫu hoa lãng mạn tặng người thương.',
  },
  {
    title: 'Hoa chúc mừng',
    slug: 'hoa-chuc-mung',
    intro: 'Hoa chúc mừng tốt nghiệp, thăng chức, kỷ niệm.',
  },
  { title: 'Hoa chia buồn', slug: 'hoa-chia-buon', intro: 'Kệ hoa, vòng hoa chia buồn trang nhã.' },
] as const

export const FLOWER_TYPES = [
  { title: 'Hoa hồng', slug: 'hoa-hong', intro: 'Các mẫu hoa hồng đỏ, hồng, trắng giao nhanh.' },
  { title: 'Lan hồ điệp', slug: 'lan-ho-diep', intro: 'Chậu lan hồ điệp sang trọng, bền lâu.' },
] as const

export const DISTRICTS = [
  { district: 'Quận 1', slug: 'quan-1', fee: 30000, sameDayCutoff: '15:00' },
  { district: 'Quận 3', slug: 'quan-3', fee: 30000, sameDayCutoff: '15:00' },
  { district: 'Bình Thạnh', slug: 'binh-thanh', fee: 40000, sameDayCutoff: '14:00' },
] as const

type SeedProduct = {
  name: string
  slug: string
  price: number
  salePrice?: number
  color: string
  occasions: (typeof OCCASIONS)[number]['slug'][]
  categories: (typeof FLOWER_TYPES)[number]['slug'][]
  flowers: NonNullable<Product['flowers']>
  colors: NonNullable<Product['colors']>
  size: NonNullable<Product['size']>
  isFeatured?: boolean
  shortDescription: string
}

export const PRODUCTS: SeedProduct[] = [
  {
    name: 'Bó hồng đỏ 20 bông',
    slug: 'bo-hong-do-20-bong',
    price: 450000,
    salePrice: 390000,
    color: '#b91c1c',
    occasions: ['hoa-tinh-yeu', 'hoa-sinh-nhat'],
    categories: ['hoa-hong'],
    flowers: ['hoa-hong', 'baby'],
    colors: ['do'],
    size: 'M',
    isFeatured: true,
    shortDescription: '20 bông hồng đỏ Đà Lạt, gói giấy kraft, kèm thiệp.',
  },
  {
    name: 'Bó hồng pastel',
    slug: 'bo-hong-pastel',
    price: 520000,
    color: '#f9a8d4',
    occasions: ['hoa-sinh-nhat', 'hoa-chuc-mung'],
    categories: ['hoa-hong'],
    flowers: ['hoa-hong', 'cat-tuong'],
    colors: ['hong', 'trang'],
    size: 'M',
    isFeatured: true,
    shortDescription: 'Hồng phấn và cát tường trắng, tông nhẹ nhàng.',
  },
  {
    name: 'Giỏ hoa hướng dương',
    slug: 'gio-hoa-huong-duong',
    price: 650000,
    color: '#eab308',
    occasions: ['hoa-chuc-mung', 'hoa-sinh-nhat'],
    categories: [],
    flowers: ['huong-duong', 'baby'],
    colors: ['vang'],
    size: 'L',
    shortDescription: 'Giỏ hướng dương rực rỡ, hợp chúc mừng tốt nghiệp.',
  },
  {
    name: 'Kệ hoa khai trương Phát Tài',
    slug: 'ke-hoa-khai-truong-phat-tai',
    price: 1500000,
    color: '#dc2626',
    occasions: ['hoa-khai-truong'],
    categories: [],
    flowers: ['dong-tien', 'hoa-ly', 'cam-chuong'],
    colors: ['do', 'vang'],
    size: 'L',
    isFeatured: true,
    shortDescription: 'Kệ hoa 2 tầng đỏ vàng, kèm băng rôn chúc mừng.',
  },
  {
    name: 'Chậu lan hồ điệp trắng 3 cành',
    slug: 'chau-lan-ho-diep-trang-3-canh',
    price: 1800000,
    color: '#a3a3a3',
    occasions: ['hoa-khai-truong', 'hoa-chuc-mung'],
    categories: ['lan-ho-diep'],
    flowers: ['lan-ho-diep'],
    colors: ['trang'],
    size: 'L',
    shortDescription: 'Lan hồ điệp trắng 3 cành trong chậu sứ.',
  },
  {
    name: 'Bó tulip hồng',
    slug: 'bo-tulip-hong',
    price: 690000,
    color: '#ec4899',
    occasions: ['hoa-tinh-yeu'],
    categories: [],
    flowers: ['tulip'],
    colors: ['hong'],
    size: 'S',
    shortDescription: '10 tulip hồng nhập khẩu, gói giấy Hàn Quốc.',
  },
  {
    name: 'Bình hoa ly vàng',
    slug: 'binh-hoa-ly-vang',
    price: 580000,
    color: '#f59e0b',
    occasions: ['hoa-chuc-mung'],
    categories: [],
    flowers: ['hoa-ly'],
    colors: ['vang'],
    size: 'M',
    shortDescription: 'Bình ly vàng thơm nhẹ, trưng được 5–7 ngày.',
  },
  {
    name: 'Kệ hoa chia buồn trắng',
    slug: 'ke-hoa-chia-buon-trang',
    price: 1200000,
    color: '#6b7280',
    occasions: ['hoa-chia-buon'],
    categories: [],
    flowers: ['hoa-cuc', 'hoa-ly'],
    colors: ['trang'],
    size: 'L',
    shortDescription: 'Kệ cúc trắng và ly trắng, trang nhã.',
  },
]

export const POSTS = [
  {
    title: 'Chọn hoa sinh nhật theo tính cách người nhận',
    slug: 'chon-hoa-sinh-nhat-theo-tinh-cach',
    excerpt:
      'Gợi ý chọn màu và loại hoa sinh nhật hợp với từng người: năng động, nhẹ nhàng hay sang trọng.',
    relatedProducts: ['bo-hong-pastel', 'gio-hoa-huong-duong'],
    categories: ['hoa-sinh-nhat'],
    sections: [
      [
        'Người năng động',
        'Hướng dương và tông vàng cam mang lại cảm giác vui tươi, tràn năng lượng.',
      ],
      ['Người nhẹ nhàng', 'Hồng pastel, cát tường trắng là lựa chọn an toàn và tinh tế.'],
    ],
  },
  {
    title: 'Hoa khai trương nên chọn màu gì cho may mắn',
    slug: 'hoa-khai-truong-nen-chon-mau-gi',
    excerpt: 'Đỏ, vàng và cam là các màu mang ý nghĩa tài lộc, thịnh vượng trong ngày khai trương.',
    relatedProducts: ['ke-hoa-khai-truong-phat-tai', 'chau-lan-ho-diep-trang-3-canh'],
    categories: ['hoa-khai-truong'],
    sections: [
      ['Màu đỏ và vàng', 'Tượng trưng cho may mắn và tài lộc, phù hợp kệ hoa khai trương.'],
      ['Lan hồ điệp', 'Bền, sang trọng, chủ cửa hàng có thể trưng nhiều tuần.'],
    ],
  },
] as const

export const SEED_EDITOR = {
  name: 'Biên tập viên (mẫu)',
  email: 'editor@example.com',
}
