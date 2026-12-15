import { describe, expect, it } from 'vitest'

import { validateCutoff } from '@/collections/DeliveryAreas'
import { toDeliveryAreaView } from '@/features/content/delivery-area.mapper'

describe('delivery areas', () => {
  it.each(['14:00', '09:30', '23:59', '00:00'])('accepts cutoff %s', (v) =>
    expect(validateCutoff(v)).toBe(true),
  )
  it.each(['24:00', '9:30', '14h', '', null])('rejects cutoff %s', (v) =>
    expect(validateCutoff(v)).toMatch(/HH:mm/),
  )

  it('maps a delivery area', () => {
    const view = toDeliveryAreaView({
      id: 1,
      district: 'Quận 1',
      slug: 'quan-1',
      fee: 30000,
      sameDayCutoff: '14:00',
      createdAt: '',
      updatedAt: '',
    })
    expect(view).toMatchObject({ district: 'Quận 1', fee: 30000, isActive: true, intro: null })
  })
})
