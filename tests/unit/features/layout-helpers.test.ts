import { describe, expect, it } from 'vitest'

import { linkHref, toNavLinks } from '@/features/content/nav'
import { formatDays, formatOpeningHours } from '@/features/content/opening-hours'
import { pathFor } from '@/features/seo/paths'

describe('linkHref', () => {
  it('resolves references through the URL map', () => {
    expect(
      linkHref({ type: 'reference', reference: { relationTo: 'posts', value: { slug: 'meo' } } }),
    ).toBe(pathFor('posts', 'meo'))
    expect(
      linkHref({
        type: 'reference',
        reference: { relationTo: 'pages', value: { slug: 'gioi-thieu' } },
      }),
    ).toBe('/gioi-thieu')
  })

  it('uses custom URLs and drops unresolved references', () => {
    expect(linkHref({ type: 'custom', url: ' https://zalo.me/1 ' })).toBe('https://zalo.me/1')
    expect(linkHref({ type: 'reference', reference: { relationTo: 'pages', value: 3 } })).toBeNull()
  })
})

describe('toNavLinks', () => {
  it('keeps links with a label and an href', () => {
    expect(
      toNavLinks([
        { link: { type: 'custom', url: '/hoa/sinh-nhat', label: 'Hoa sinh nhật', newTab: null } },
        { link: { type: 'custom', url: '', label: 'Trống' } },
        { link: { type: 'custom', url: '/x', label: ' ' } },
      ]),
    ).toEqual([{ label: 'Hoa sinh nhật', href: '/hoa/sinh-nhat', newTab: false }])
  })
})

describe('opening hours', () => {
  it('formats day ranges and lists in Vietnamese', () => {
    expect(formatDays(['Mo', 'Tu', 'We', 'Th', 'Fr'])).toBe('Thứ 2 – Thứ 6')
    expect(formatDays(['Su', 'Sa'])).toBe('Thứ 7, Chủ nhật')
    expect(formatDays(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'])).toBe('Hằng ngày')
  })

  it('skips incomplete rows', () => {
    expect(
      formatOpeningHours([
        { days: ['Mo', 'Tu', 'We'], opens: '07:00', closes: '21:00' },
        { days: [], opens: '07:00', closes: '21:00' },
      ]),
    ).toEqual(['Thứ 2 – Thứ 4: 07:00–21:00'])
  })
})
