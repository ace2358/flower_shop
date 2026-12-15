import { hasRole } from './roles'

import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')

export const isAdminFieldLevel: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')
