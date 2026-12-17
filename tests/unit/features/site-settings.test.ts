import { describe, expect, it } from 'vitest'

import { toSiteSettingsView } from '@/features/content/site-settings.mapper'
import type { SiteSetting } from '@/payload-types'

const base: SiteSetting = { id: 1, shopName: 'Hoa Nhà Mình' }

describe('toSiteSettingsView', () => {
  it('maps empty optional fields to null', () => {
    const view = toSiteSettingsView({ ...base, hotline: ' ', zaloUrl: null })
    expect(view.contact).toEqual({ hotline: null, zaloUrl: null, messengerUrl: null })
    expect(view.geo).toBeNull()
    expect(view.bank).toBeNull()
    expect(view.openingHours).toEqual([])
  })

  it('maps contact, geo, hours and complete bank info', () => {
    const view = toSiteSettingsView({
      ...base,
      hotline: '0901 234 567',
      zaloUrl: 'https://zalo.me/0901234567',
      geo: { lat: 10.77, lng: 106.7 },
      openingHours: [{ days: ['Mo', 'Tu'], opens: '07:00', closes: '21:00' }],
      bank: { bin: '970436', accountNo: '0123456789', accountName: 'NGUYEN VAN A' },
    })
    expect(view.contact.hotline).toBe('0901 234 567')
    expect(view.geo).toEqual({ lat: 10.77, lng: 106.7 })
    expect(view.openingHours[0]).toEqual({ days: ['Mo', 'Tu'], opens: '07:00', closes: '21:00' })
    expect(view.bank?.bin).toBe('970436')
  })

  it('ignores incomplete bank info', () => {
    expect(toSiteSettingsView({ ...base, bank: { bin: '970436' } }).bank).toBeNull()
  })
})
