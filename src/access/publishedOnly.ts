import { hasRole } from './roles'

import type { Access } from 'payload'

/** Staff see drafts; the public only sees published documents. */
export const publishedOnly: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin', 'editor')) return true
  return { _status: { equals: 'published' } }
}
