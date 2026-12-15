import { describe, expect, it } from 'vitest'

import { buildMediaFilename } from '@/hooks/renameUpload'

describe('buildMediaFilename', () => {
  it('uses the alt text when present', () => {
    expect(buildMediaFilename('IMG_2031.JPG', 'Bó hồng đỏ 20 bông', 'abc123')).toBe(
      'bo-hong-do-20-bong-abc123.jpg',
    )
  })

  it('falls back to the original name, then to "anh"', () => {
    expect(buildMediaFilename('Hoa Cúc Tết.png', '', 'abc123')).toBe('hoa-cuc-tet-abc123.png')
    expect(buildMediaFilename('###.webp', null, 'abc123')).toBe('anh-abc123.webp')
  })

  it('caps the length and adds a random suffix by default', () => {
    const name = buildMediaFilename('a.jpg', 'x'.repeat(200))
    expect(name).toMatch(/^x{60}-[0-9a-f]{6}\.jpg$/)
  })
})
