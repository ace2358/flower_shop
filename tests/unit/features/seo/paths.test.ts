import { describe, expect, it } from 'vitest'

import { isRoutedCollection, pathFor } from '@/features/seo/paths'

describe('pathFor', () => {
  it('builds paths per collection', () => {
    expect(pathFor('products', 'bo-hong-do')).toBe('/san-pham/bo-hong-do')
    expect(pathFor('categories', 'sinh-nhat')).toBe('/hoa/sinh-nhat')
    expect(pathFor('delivery-areas', 'quan-1')).toBe('/giao-hoa/quan-1')
    expect(pathFor('posts', 'cach-cam-hoa')).toBe('/posts/cach-cam-hoa')
    expect(pathFor('pages', 'gioi-thieu')).toBe('/gioi-thieu')
  })

  it('maps the home page to /', () => {
    expect(pathFor('pages', 'home')).toBe('/')
  })

  it('knows which collections have public URLs', () => {
    expect(isRoutedCollection('products')).toBe(true)
    expect(isRoutedCollection('orders')).toBe(false)
  })
})
