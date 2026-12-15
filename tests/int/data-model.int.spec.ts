/**
 * Phase 2 "done when": the public only sees published content, orders are private, and
 * order codes/totals are generated server-side. Runs against the database in .env
 * (migrated). Creates its own fixtures and removes them afterwards.
 */
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { ORDER_CODE_PATTERN } from '@/features/orders/order.code'
import type { User } from '@/payload-types'
import config from '@/payload.config'

const run = `t${Date.now().toString(36)}`
const ctx = { disableRevalidate: true }

let payload: Payload
let editor: User
const created: {
  collection: 'products' | 'categories' | 'delivery-areas' | 'orders' | 'media' | 'users'
  id: number
}[] = []

const track = <T extends { id: number }>(
  collection: (typeof created)[number]['collection'],
  doc: T,
) => {
  created.push({ collection, id: doc.id })
  return doc
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  // On an empty database the first user is promoted to admin (see Users), so make sure the
  // editor fixture is never the first user.
  if ((await payload.count({ collection: 'users' })).totalDocs === 0) {
    track(
      'users',
      await payload.create({
        collection: 'users',
        data: { email: `${run}-admin@example.com`, password: 'test-password', role: 'admin' },
        context: ctx,
      }),
    )
  }
  editor = track(
    'users',
    await payload.create({
      collection: 'users',
      data: {
        email: `${run}-editor@example.com`,
        password: 'test-password',
        name: 'Editor',
        role: 'editor',
      },
      context: ctx,
    }),
  )
})

afterAll(async () => {
  for (const { collection, id } of created.reverse()) {
    await payload.delete({ collection, id, context: ctx }).catch(() => undefined)
  }
})

let productCount = 0

async function makeProduct(status: 'draft' | 'published') {
  productCount += 1
  const image = track(
    'media',
    await payload.create({
      collection: 'media',
      data: { alt: `Ảnh ${run}` },
      file: {
        data: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
          'base64',
        ),
        mimetype: 'image/png',
        name: 'pixel.png',
        size: 68,
      },
      context: ctx,
    }),
  )
  return track(
    'products',
    await payload.create({
      collection: 'products',
      // slug is generated from the name by the slug field hook
      data: {
        name: `Hoa ${status} ${productCount} ${run}`,
        price: 450000,
        images: [image.id],
        _status: status,
      } as RequiredDataFromCollectionSlug<'products'>,
      draft: status === 'draft',
      context: ctx,
    }),
  )
}

describe('public visibility', () => {
  it('hides draft products from the public and shows them to editors', async () => {
    const draft = await makeProduct('draft')
    const published = await makeProduct('published')
    expect(published.slug).toBe(`hoa-published-2-${run}`)

    const publicIds = (
      await payload.find({
        collection: 'products',
        where: { name: { contains: run } },
        overrideAccess: false,
      })
    ).docs.map((d) => d.id)
    expect(publicIds).toContain(published.id)
    expect(publicIds).not.toContain(draft.id)

    const editorIds = (
      await payload.find({
        collection: 'products',
        where: { name: { contains: run } },
        overrideAccess: false,
        user: editor,
        draft: true,
      })
    ).docs.map((d) => d.id)
    expect(editorIds).toEqual(expect.arrayContaining([draft.id, published.id]))
  })

  it('denies public access to orders', async () => {
    await expect(payload.find({ collection: 'orders', overrideAccess: false })).rejects.toThrow()
  })

  it('does not let an editor promote themselves', async () => {
    expect(editor.role).toBe('editor')
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' },
      overrideAccess: false,
      user: editor,
      context: ctx,
    })
    expect(updated.role).toBe('editor')
  })
})

describe('orders', () => {
  it('generates sequential codes and computes totals server-side', async () => {
    const product = await makeProduct('published')
    const area = track(
      'delivery-areas',
      await payload.create({
        collection: 'delivery-areas',
        data: {
          district: `Quận test ${run}`,
          fee: 30000,
          sameDayCutoff: '14:00',
          _status: 'published',
        } as RequiredDataFromCollectionSlug<'delivery-areas'>,
        context: ctx,
      }),
    )

    const base = {
      customerName: 'Khách test',
      customerPhone: '+84 901 234 567',
      recipientName: 'Người nhận',
      recipientPhone: '0901.234.568',
      address: '1 Lê Lợi, Quận 1',
      deliveryArea: area.id,
      deliveryDate: new Date().toISOString(),
      timeSlot: '08-10' as const,
      paymentMethod: 'vietqr' as const,
      status: 'new' as const,
      // Tampered values: the hook must ignore these and recompute.
      subtotal: 1,
      total: 1,
      items: [{ product: product.id, qty: 2 }],
    }

    const first = track(
      'orders',
      await payload.create({
        collection: 'orders',
        data: base,
        overrideAccess: false,
        user: editor,
        context: ctx,
      }),
    )
    const second = track(
      'orders',
      await payload.create({
        collection: 'orders',
        data: base,
        overrideAccess: false,
        user: editor,
        context: ctx,
      }),
    )

    expect(first.code).toMatch(ORDER_CODE_PATTERN)
    expect(Number(second.code?.slice(-4))).toBe(Number(first.code?.slice(-4)) + 1)
    expect(first.items[0]).toMatchObject({
      nameSnapshot: product.name,
      priceSnapshot: 450000,
      qty: 2,
    })
    expect(first).toMatchObject({ subtotal: 900000, deliveryFee: 30000, total: 930000 })
    expect(first.customerPhone).toBe('0901234567')
    expect(first.recipientPhone).toBe('0901234568')
  })

  it('rejects order creation without a staff user', async () => {
    await expect(
      payload.create({
        collection: 'orders',
        // reason: access check runs before validation; the payload content is irrelevant.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: {} as any,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
