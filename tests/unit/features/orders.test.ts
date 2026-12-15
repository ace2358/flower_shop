import { describe, expect, it } from 'vitest'

import { nextOrderCode, ORDER_CODE_PATTERN, orderCodePrefix } from '@/features/orders/order.code'
import { computeOrderTotals } from '@/features/orders/order.totals'

describe('order codes', () => {
  it('uses the shop month', () => {
    // 31 Jan 2027 18:00 UTC is 1 Feb in Vietnam
    expect(orderCodePrefix(new Date('2027-01-31T18:00:00Z'))).toBe('HOA-2702-')
  })

  it('starts at 0001 and increments', () => {
    expect(nextOrderCode('HOA-2702-')).toBe('HOA-2702-0001')
    expect(nextOrderCode('HOA-2702-', 'HOA-2702-0041')).toBe('HOA-2702-0042')
    expect(nextOrderCode('HOA-2702-', 'HOA-2701-0099')).toBe('HOA-2702-0001')
    expect(nextOrderCode('HOA-2702-', 'HOA-2702-9999')).toBe('HOA-2702-10000')
    expect(ORDER_CODE_PATTERN.test('HOA-2702-0042')).toBe(true)
  })
})

describe('computeOrderTotals', () => {
  it('sums lines and adds the delivery fee', () => {
    expect(
      computeOrderTotals(
        [
          { priceSnapshot: 450000, qty: 2 },
          { priceSnapshot: 120000, qty: 1 },
        ],
        30000,
      ),
    ).toEqual({ subtotal: 1020000, deliveryFee: 30000, total: 1050000 })
  })

  it('treats missing values as zero', () => {
    expect(computeOrderTotals(undefined)).toEqual({ subtotal: 0, deliveryFee: 0, total: 0 })
    expect(computeOrderTotals([{ priceSnapshot: 100000, qty: -1 }])).toMatchObject({ subtotal: 0 })
  })
})
