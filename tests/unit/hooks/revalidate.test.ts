import { describe, expect, it } from 'vitest'

import { pathsToRevalidate } from '@/hooks/revalidateOnPublish'

describe('pathsToRevalidate', () => {
  const p = (slug: string, status: 'draft' | 'published') => ({ slug, _status: status })

  it('revalidates a newly published doc', () => {
    expect(
      pathsToRevalidate('/san-pham', p('bo-hong', 'published'), p('bo-hong', 'draft')),
    ).toEqual(['/san-pham/bo-hong'])
  })

  it('ignores draft saves', () => {
    expect(pathsToRevalidate('/san-pham', p('bo-hong', 'draft'), p('bo-hong', 'draft'))).toEqual([])
  })

  it('revalidates old and new URLs when a published slug changes', () => {
    expect(pathsToRevalidate('/hoa', p('hoa-moi', 'published'), p('hoa-cu', 'published'))).toEqual([
      '/hoa/hoa-moi',
      '/hoa/hoa-cu',
    ])
  })

  it('revalidates the old URL on unpublish', () => {
    expect(pathsToRevalidate('/hoa', p('hoa-cu', 'draft'), p('hoa-cu', 'published'))).toEqual([
      '/hoa/hoa-cu',
    ])
  })
})
