import { describe, expect, it, vi } from 'vitest'

import { validateVND } from '@/fields/money'
import { validatePublishWindow } from '@/fields/publish-window'
import { guardPublishedSlug, slugField } from '@/fields/slug'

import type { TextField } from 'payload'

describe('validateVND', () => {
  it('accepts integers and empty optional values', () => {
    expect(validateVND(450000)).toBe(true)
    expect(validateVND(0)).toBe(true)
    expect(validateVND(null)).toBe(true)
  })
  it('rejects decimals, negatives and missing required values', () => {
    expect(validateVND(1.5)).toMatch(/số nguyên/)
    expect(validateVND(-1)).toMatch(/số nguyên/)
    expect(validateVND(undefined, { required: true })).toMatch(/Vui lòng/)
  })
})

describe('validatePublishWindow', () => {
  it('requires from ≤ to', () => {
    expect(validatePublishWindow({ availableFrom: '2027-01-20', availableTo: '2027-02-10' })).toBe(
      true,
    )
    expect(
      validatePublishWindow({ availableFrom: '2027-02-10', availableTo: '2027-01-20' }),
    ).toMatch(/sau ngày bắt đầu/)
    expect(validatePublishWindow({ availableFrom: '2027-02-10' })).toBe(true)
  })
})

describe('slugField', () => {
  it('uses the Vietnamese slugify', () => {
    const row = slugField({ from: 'name', pathPrefix: '/san-pham' })
    const slug = row.fields.find((f) => 'name' in f && f.name === 'slug') as TextField
    const fn = (slug.custom as { slugify: (a: { valueToSlugify: unknown }) => unknown }).slugify
    expect(fn({ valueToSlugify: 'Bó hồng đỏ' })).toBe('bo-hong-do')
    expect(slug.hooks?.beforeChange?.length).toBeGreaterThan(0)
  })
})

describe('guardPublishedSlug', () => {
  const run = (opts: { status?: string; redirects?: number; value?: string; allow?: boolean }) => {
    const count = vi.fn().mockResolvedValue({ totalDocs: opts.redirects ?? 0 })
    const hook = guardPublishedSlug('/san-pham')
    // reason: a FieldHook receives a large args object; only these keys are read.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const args: any = {
      value: opts.value ?? 'bo-hong-moi',
      originalDoc: { slug: 'bo-hong', _status: opts.status ?? 'published' },
      req: { payload: { count } },
      context: opts.allow ? { allowSlugChange: true } : {},
      path: ['slug'],
    }
    return { result: hook(args), count }
  }

  it('allows changes on drafts and unchanged slugs', async () => {
    await expect(run({ status: 'draft' }).result).resolves.toBe('bo-hong-moi')
    await expect(run({ value: 'bo-hong' }).result).resolves.toBe('bo-hong')
  })

  it('blocks a published slug change without a redirect', async () => {
    const { result, count } = run({})
    await expect(result).rejects.toThrow()
    expect(count).toHaveBeenCalledWith(
      expect.objectContaining({ where: { from: { equals: '/san-pham/bo-hong' } } }),
    )
  })

  it('allows it when a redirect exists or the context allows it', async () => {
    await expect(run({ redirects: 1 }).result).resolves.toBe('bo-hong-moi')
    await expect(run({ allow: true }).result).resolves.toBe('bo-hong-moi')
  })
})
