import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import {
  DEFAULT_USER_MESSAGE,
  ExternalServiceError,
  NotFoundError,
  ValidationError,
} from '@/lib/errors'
import { fail, ok, toActionError } from '@/lib/result'

describe('Result helpers', () => {
  it('builds ok and fail results', () => {
    expect(ok({ code: 'HOA-2702-0001' })).toEqual({ ok: true, data: { code: 'HOA-2702-0001' } })
    expect(fail('X', 'msg')).toEqual({ ok: false, error: { code: 'X', message: 'msg' } })
  })
})

describe('toActionError', () => {
  it('maps ZodError to VALIDATION with field errors', () => {
    const schema = z.object({ phone: z.string().min(10, 'Số điện thoại chưa đúng') })
    const parsed = schema.safeParse({ phone: '123' })
    expect(parsed.success).toBe(false)
    const result = toActionError(parsed.error)
    expect(result.error.code).toBe('VALIDATION')
    expect(result.error.fieldErrors).toEqual({ phone: ['Số điện thoại chưa đúng'] })
  })

  it('keeps ValidationError field errors', () => {
    const result = toActionError(new ValidationError('bad', { name: ['Bắt buộc'] }))
    expect(result.error).toMatchObject({ code: 'VALIDATION', fieldErrors: { name: ['Bắt buộc'] } })
  })

  it('returns the Vietnamese user message, never the internal one', () => {
    const result = toActionError(new NotFoundError('product 42 missing in DB'))
    expect(result.error.code).toBe('NOT_FOUND')
    expect(result.error.message).not.toContain('DB')

    const external = toActionError(new ExternalServiceError('telegram', 'timeout after 5s'))
    expect(external.error).toEqual({ code: 'EXTERNAL', message: DEFAULT_USER_MESSAGE })
  })

  it('hides unknown errors behind INTERNAL', () => {
    const result = toActionError(new Error('connection refused at 10.0.0.3'))
    expect(result.error).toEqual({ code: 'INTERNAL', message: DEFAULT_USER_MESSAGE })
  })
})
