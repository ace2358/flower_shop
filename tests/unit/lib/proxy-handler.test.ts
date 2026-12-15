import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { createProxyHandler, isBasicAuthValid, REQUEST_ID_HEADER } from '@/lib/proxy-handler'

const req = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(new URL(path, 'http://localhost:3000'), { headers })

const basic = (credentials: string) => `Basic ${btoa(credentials)}`

describe('proxy handler', () => {
  const dev = createProxyHandler({ noindex: true })
  const staging = createProxyHandler({ noindex: true, basicAuth: 'shop:secret' })
  const prod = createProxyHandler({ noindex: false })

  it('adds a request id, or keeps a valid incoming one', () => {
    const generated = dev(req('/'))
    expect(generated.headers.get(REQUEST_ID_HEADER)).toMatch(/^[0-9a-f-]{36}$/)

    const kept = dev(req('/', { [REQUEST_ID_HEADER]: 'abc12345-from-cf' }))
    expect(kept.headers.get(REQUEST_ID_HEADER)).toBe('abc12345-from-cf')

    const replaced = dev(req('/', { [REQUEST_ID_HEADER]: 'bad id <script>' }))
    expect(replaced.headers.get(REQUEST_ID_HEADER)).not.toBe('bad id <script>')
  })

  it('sets noindex unless the site is indexable', () => {
    expect(dev(req('/')).headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
    expect(prod(req('/')).headers.get('X-Robots-Tag')).toBeNull()
  })

  it('requires basic auth on staging frontend routes', () => {
    const denied = staging(req('/hoa/hoa-sinh-nhat'))
    expect(denied.status).toBe(401)
    expect(denied.headers.get('WWW-Authenticate')).toContain('Basic')
    expect(denied.headers.get('X-Robots-Tag')).toBe('noindex, nofollow')

    expect(staging(req('/', { authorization: basic('shop:wrong') })).status).toBe(401)
    expect(staging(req('/', { authorization: basic('shop:secret') })).status).toBe(200)
  })

  it('leaves /admin and /api to Payload auth on staging', () => {
    expect(staging(req('/admin')).status).toBe(200)
    expect(staging(req('/api/users/me')).status).toBe(200)
  })

  it('301-redirects uppercase frontend paths to lowercase, keeping the query', () => {
    const res = prod(req('/San-Pham/Bo-Hong?ref=zalo'))
    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe('http://localhost:3000/san-pham/bo-hong?ref=zalo')
  })

  it('does not touch casing on Payload routes', () => {
    expect(prod(req('/admin/collections/Users')).status).toBe(200)
    expect(prod(req('/api/Media/file/A.jpg')).status).toBe(200)
  })
})

describe('isBasicAuthValid', () => {
  it('handles malformed headers', () => {
    expect(isBasicAuthValid(null, 'a:b')).toBe(false)
    expect(isBasicAuthValid('Bearer x', 'a:b')).toBe(false)
    expect(isBasicAuthValid('Basic %%%', 'a:b')).toBe(false)
    expect(isBasicAuthValid(basic('a:b'), 'a:b')).toBe(true)
  })
})
