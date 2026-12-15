import { describe, expect, it } from 'vitest'

import { adminOrSelf } from '@/access/adminOrSelf'
import { isAdmin } from '@/access/isAdmin'
import { canAccessAdmin, isEditorOrAdmin } from '@/access/isEditorOrAdmin'
import { publishedOnly } from '@/access/publishedOnly'

import type { PayloadRequest } from 'payload'

// reason: access functions only read req.user; a full PayloadRequest is not needed here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const args = (user: { id: number; role: 'admin' | 'editor' } | null): any => ({
  req: { user } as unknown as PayloadRequest,
})

const admin = { id: 1, role: 'admin' as const }
const editor = { id: 2, role: 'editor' as const }

describe('access control', () => {
  it('isAdmin allows only admins', () => {
    expect(isAdmin(args(admin))).toBe(true)
    expect(isAdmin(args(editor))).toBe(false)
    expect(isAdmin(args(null))).toBe(false)
  })

  it('isEditorOrAdmin / canAccessAdmin allow staff only', () => {
    for (const fn of [isEditorOrAdmin, canAccessAdmin]) {
      expect(fn(args(admin))).toBe(true)
      expect(fn(args(editor))).toBe(true)
      expect(fn(args(null))).toBe(false)
    }
  })

  it('publishedOnly limits the public to published docs', () => {
    expect(publishedOnly(args(editor))).toBe(true)
    expect(publishedOnly(args(null))).toEqual({ _status: { equals: 'published' } })
  })

  it('adminOrSelf scopes editors to their own user', () => {
    expect(adminOrSelf(args(admin))).toBe(true)
    expect(adminOrSelf(args(editor))).toEqual({ id: { equals: 2 } })
    expect(adminOrSelf(args(null))).toBe(false)
  })
})
