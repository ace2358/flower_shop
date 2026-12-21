/**
 * Development seed: `pnpm seed`. Idempotent (upserts by slug/email), refuses production.
 * Run against a migrated database (`pnpm migrate` first).
 */
import { getPayload, type CollectionSlug, type Payload, type RequestContext } from 'payload'

import { env } from '@/lib/env'
import config from '@payload-config'

import { DISTRICTS, FLOWER_TYPES, OCCASIONS, POSTS, PRODUCTS, SEED_EDITOR } from './data'
import { placeholderImage } from './images'
import { heading, paragraph, richText } from './lexical'

const context: RequestContext = { disableRevalidate: true, allowSlugChange: true }

async function findIdBy(
  payload: Payload,
  collection: CollectionSlug,
  field: string,
  value: string,
): Promise<number | undefined> {
  const { docs } = await payload.find({
    collection,
    where: { [field]: { equals: value } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
    pagination: false,
  })
  return docs[0]?.id as number | undefined
}

async function upsert<T extends CollectionSlug>(
  payload: Payload,
  collection: T,
  field: string,
  value: string,
  // reason: data shape differs per collection; each call site passes a typed literal.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any,
): Promise<number> {
  const id = await findIdBy(payload, collection, field, value)
  if (id) {
    await payload.update({ collection, id, data, context, overrideAccess: true, depth: 0 })
    return id
  }
  const doc = await payload.create({ collection, data, context, overrideAccess: true, depth: 0 })
  return doc.id as number
}

async function seedImage(payload: Payload, alt: string, color: string): Promise<number> {
  const existing = await findIdBy(payload, 'media', 'alt', alt)
  if (existing) return existing
  const data = await placeholderImage(alt, color)
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/jpeg', name: `${alt}.jpg`, size: data.length },
    context,
    overrideAccess: true,
  })
  return doc.id
}

export async function seed(payload: Payload): Promise<void> {
  const log = (msg: string) => payload.logger.info(`[seed] ${msg}`)

  log('categories')
  const categoryIds = new Map<string, number>()
  for (const c of OCCASIONS) {
    categoryIds.set(
      c.slug,
      await upsert(payload, 'categories', 'slug', c.slug, {
        title: c.title,
        slug: c.slug,
        generateSlug: false,
        type: 'occasion',
        intro: richText(paragraph(c.intro)),
        faq: [
          {
            question: 'Shop có giao trong ngày không?',
            answer: 'Có. Đặt trước giờ chốt của khu vực, shop giao trong ngày.',
          },
        ],
        _status: 'published',
      }),
    )
  }
  for (const c of FLOWER_TYPES) {
    categoryIds.set(
      c.slug,
      await upsert(payload, 'categories', 'slug', c.slug, {
        title: c.title,
        slug: c.slug,
        generateSlug: false,
        type: 'flower-type',
        intro: richText(paragraph(c.intro)),
        _status: 'published',
      }),
    )
  }

  log('products')
  const productIds = new Map<string, number>()
  for (const p of PRODUCTS) {
    const imageId = await seedImage(payload, p.name, p.color)
    productIds.set(
      p.slug,
      await upsert(payload, 'products', 'slug', p.slug, {
        name: p.name,
        slug: p.slug,
        generateSlug: false,
        price: p.price,
        salePrice: p.salePrice ?? null,
        images: [imageId],
        shortDescription: p.shortDescription,
        description: richText(
          paragraph(p.shortDescription),
          paragraph('Hoa tươi mới mỗi ngày, giao nhanh nội thành TP.HCM.'),
        ),
        occasions: p.occasions.map((s) => categoryIds.get(s)),
        categories: p.categories.map((s) => categoryIds.get(s)),
        flowers: p.flowers,
        colors: p.colors,
        size: p.size,
        isAvailable: true,
        isFeatured: Boolean(p.isFeatured),
        _status: 'published',
      }),
    )
  }

  log('delivery areas')
  for (const d of DISTRICTS) {
    await upsert(payload, 'delivery-areas', 'slug', d.slug, {
      ...d,
      generateSlug: false,
      intro: richText(
        paragraph(
          `Shop giao hoa tận nơi tại ${d.district}, nhận đơn giao trong ngày trước ${d.sameDayCutoff}.`,
        ),
      ),
      isActive: true,
      _status: 'published',
    })
  }

  log('editor user')
  const editorId = await upsert(payload, 'users', 'email', SEED_EDITOR.email, {
    ...SEED_EDITOR,
    role: 'editor',
    password: env.SEED_EDITOR_PASSWORD || 'editor-dev-password',
  })

  log('posts')
  for (const post of POSTS) {
    await upsert(payload, 'posts', 'slug', post.slug, {
      title: post.title,
      slug: post.slug,
      generateSlug: false,
      excerpt: post.excerpt,
      content: richText(...post.sections.flatMap(([h, p]) => [heading(h), paragraph(p)])),
      relatedProducts: post.relatedProducts.map((s) => productIds.get(s)),
      categories: post.categories.map((s) => categoryIds.get(s)),
      authors: [editorId],
      publishedAt: new Date().toISOString(),
      _status: 'published',
    })
  }

  log('globals')
  await payload.updateGlobal({
    slug: 'site-settings',
    // TODO(manh): real shop name, contact links, address and bank info (plan Q2, Q3).
    data: {
      shopName: 'Tiệm Hoa (tên tạm)',
      address: 'TP. Hồ Chí Minh',
      // Placeholders so the contact bar renders in dev and e2e.
      hotline: '0900 000 000',
      zaloUrl: 'https://zalo.me/0900000000',
      messengerUrl: 'https://m.me/tiemhoa.placeholder',
      openingHours: [
        { days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], opens: '07:00', closes: '21:00' },
      ],
    },
    context,
    overrideAccess: true,
  })
  await payload.updateGlobal({
    slug: 'header',
    data: {
      navItems: [
        { link: { type: 'custom', url: '/hoa/hoa-sinh-nhat', label: 'Hoa sinh nhật' } },
        { link: { type: 'custom', url: '/hoa/hoa-khai-truong', label: 'Hoa khai trương' } },
        { link: { type: 'custom', url: '/hoa/hoa-tinh-yeu', label: 'Hoa tình yêu' } },
        { link: { type: 'custom', url: '/blog', label: 'Blog' } },
      ],
    },
    context,
    overrideAccess: true,
  })

  log('home page')
  await upsert(payload, 'pages', 'slug', 'home', {
    title: 'Trang chủ',
    slug: 'home',
    _status: 'published',
    hero: {
      type: 'lowImpact',
      richText: richText(
        heading('Hoa tươi giao nhanh tại TP.HCM', 'h1'),
        paragraph(
          'Bó hoa, giỏ hoa, lan hồ điệp cho sinh nhật, khai trương, tình yêu. Nhắn Zalo hoặc gọi để đặt, giao trong ngày.',
        ),
      ),
    },
    layout: [
      { blockType: 'productGrid', heading: 'Mẫu hoa nổi bật', source: 'featured', limit: 8 },
      {
        blockType: 'productGrid',
        heading: 'Hoa sinh nhật',
        source: 'category',
        category: categoryIds.get('hoa-sinh-nhat'),
        limit: 4,
      },
      {
        blockType: 'faq',
        heading: 'Câu hỏi thường gặp',
        items: [
          {
            question: 'Shop có giao hoa trong ngày không?',
            answer:
              'Có. Đặt trước giờ chốt của từng quận (thường là 14:00) để nhận hoa trong ngày.',
          },
          {
            question: 'Thanh toán thế nào?',
            answer: 'Chuyển khoản qua mã VietQR sau khi shop xác nhận đơn.',
          },
        ],
      },
      {
        blockType: 'testimonials',
        heading: 'Khách hàng nói gì',
        // TODO(manh): replace with real customer feedback before go-live.
        items: [
          {
            quote: 'Hoa tươi, gói đẹp, giao đúng giờ. (nội dung mẫu)',
            name: 'Khách mẫu',
            note: 'Quận 3',
          },
        ],
      },
    ],
    meta: {
      description:
        'Tiệm hoa tươi gia đình tại TP.HCM: hoa sinh nhật, khai trương, tình yêu, lan hồ điệp. Giao nhanh trong ngày, nhắn Zalo hoặc gọi để đặt hoa.',
    },
  })

  log(
    `done: ${categoryIds.size} categories, ${productIds.size} products, ${DISTRICTS.length} districts, ${POSTS.length} posts`,
  )
}

async function main() {
  if (env.SITE_ENV === 'production') {
    throw new Error('Refusing to seed a production database (SITE_ENV=production).')
  }
  const payload = await getPayload({ config })
  await seed(payload)
  await payload.destroy()
}

// `payload run src/seed/index.ts` imports this file and waits for top-level await.
await main()
