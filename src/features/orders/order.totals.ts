/** Pure order arithmetic, shared by the Orders hook (admin) and the order service (Phase 5). */

export type OrderLine = { priceSnapshot?: number | null; qty?: number | null }

export function computeOrderTotals(items: OrderLine[] | null | undefined, deliveryFee = 0) {
  const subtotal = (items ?? []).reduce(
    (sum, item) => sum + (item.priceSnapshot ?? 0) * Math.max(0, item.qty ?? 0),
    0,
  )
  return { subtotal, deliveryFee, total: subtotal + deliveryFee }
}
