import { hasRole } from './roles'

import type { Access } from 'payload'

/** Admins see every user; editors only themselves. */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin')) return true
  if (user) return { id: { equals: user.id } }
  return false
}
