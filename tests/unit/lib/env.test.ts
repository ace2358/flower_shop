import { describe, expect, it } from 'vitest'

import { EnvValidationError, parseEnv } from '@/lib/env'

const base = {
  DATABASE_URI: 'postgres://postgres:postgres@localhost:5432/flower_shop',
  PAYLOAD_SECRET: '0123456789abcdef0123',
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
}

describe('parseEnv', () => {
  it('accepts the minimal required set and applies defaults', () => {
    const env = parseEnv(base)
    expect(env.SITE_ENV).toBe('development')
    expect(env.SITE_INDEXABLE).toBe(false)
    expect(env.TELEGRAM_BOT_TOKEN).toBeUndefined()
  })

  it('treats empty strings as unset', () => {
    expect(parseEnv({ ...base, TELEGRAM_BOT_TOKEN: '' }).TELEGRAM_BOT_TOKEN).toBeUndefined()
  })

  it('lists every invalid variable in one error', () => {
    expect(() => parseEnv({ PAYLOAD_SECRET: 'short' })).toThrowError(EnvValidationError)
    try {
      parseEnv({ PAYLOAD_SECRET: 'short' })
    } catch (e) {
      const message = (e as Error).message
      expect(message).toContain('DATABASE_URI')
      expect(message).toContain('PAYLOAD_SECRET')
      expect(message).toContain('NEXT_PUBLIC_SITE_URL')
    }
  })

  it('rejects a site URL with a trailing slash', () => {
    expect(() => parseEnv({ ...base, NEXT_PUBLIC_SITE_URL: 'https://example.com/' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })

  it('requires basic auth on staging', () => {
    expect(() => parseEnv({ ...base, SITE_ENV: 'staging' })).toThrow(/STAGING_BASIC_AUTH/)
    expect(
      parseEnv({ ...base, SITE_ENV: 'staging', STAGING_BASIC_AUTH: 'shop:secret' }).SITE_ENV,
    ).toBe('staging')
  })

  it('only allows indexing in production', () => {
    expect(() => parseEnv({ ...base, SITE_INDEXABLE: 'true' })).toThrow(/SITE_INDEXABLE/)
    expect(
      parseEnv({ ...base, SITE_ENV: 'production', SITE_INDEXABLE: 'true' }).SITE_INDEXABLE,
    ).toBe(true)
  })
})
