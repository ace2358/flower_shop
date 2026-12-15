import { resolvePrice } from '@/features/catalog/catalog.mapper'
import { nextOrderCode, orderCodePrefix } from '@/features/orders/order.code'
import { computeOrderTotals } from '@/features/orders/order.totals'
import { normalizeVNPhone } from '@/lib/phone'
import type { Order } from '@/payload-types'

import type { CollectionBeforeChangeHook } from 'payload'

type OrderData = Partial<Order>

/**
 * HOA-YYMM-#### on create, in shop time. The unique index on `code` rejects a duplicate
 * if two orders race; the Phase 5 order service retries once on that conflict.
 */
export const generateOrderCode: CollectionBeforeChangeHook<Order> = async ({
  data,
  operation,
  req,
}) => {
  if (operation !== 'create') return data
  const prefix = orderCodePrefix()
  const { docs } = await req.payload.find({
    collection: 'orders',
    where: { code: { like: prefix } },
    sort: '-code',
    limit: 1,
    depth: 0,
    select: { code: true },
    overrideAccess: true,
    req,
  })
  return { ...data, code: nextOrderCode(prefix, docs[0]?.code) }
}

/**
 * Fills missing item snapshots from the product (for orders typed in by staff), takes the
 * delivery fee from the area when not set, and always recomputes totals server-side.
 */
export const prepareOrder: CollectionBeforeChangeHook<Order> = async ({
  data,
  req,
  originalDoc,
}) => {
  const next: OrderData = { ...data }

  next.customerPhone = normalizeVNPhone(next.customerPhone) ?? next.customerPhone
  next.recipientPhone = normalizeVNPhone(next.recipientPhone) ?? next.recipientPhone

  if (Array.isArray(next.items)) {
    next.items = await Promise.all(
      next.items.map(async (item) => {
        if ((item.nameSnapshot && typeof item.priceSnapshot === 'number') || !item.product)
          return item
        const productId = typeof item.product === 'object' ? item.product.id : item.product
        const product = await req.payload.findByID({
          collection: 'products',
          id: productId,
          depth: 0,
          overrideAccess: true,
          req,
        })
        return {
          ...item,
          nameSnapshot: item.nameSnapshot || product.name,
          priceSnapshot:
            typeof item.priceSnapshot === 'number'
              ? item.priceSnapshot
              : resolvePrice(product).price,
        }
      }),
    )
  }

  const areaChanged =
    next.deliveryArea !== undefined && next.deliveryArea !== originalDoc?.deliveryArea
  if (next.deliveryArea && (typeof next.deliveryFee !== 'number' || areaChanged)) {
    const areaId = typeof next.deliveryArea === 'object' ? next.deliveryArea.id : next.deliveryArea
    const area = await req.payload.findByID({
      collection: 'delivery-areas',
      id: areaId,
      depth: 0,
      overrideAccess: true,
      draft: false,
      req,
    })
    next.deliveryFee = area.fee
  }

  const items = next.items ?? originalDoc?.items
  const fee = next.deliveryFee ?? originalDoc?.deliveryFee ?? 0
  return { ...next, ...computeOrderTotals(items, fee) }
}
