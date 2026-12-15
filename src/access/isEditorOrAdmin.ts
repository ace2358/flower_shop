import { hasRole } from './roles'

import type { Access, PayloadRequest } from 'payload'

/** Any logged-in staff member. Use for create/update/delete on content. */
export const isEditorOrAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin', 'editor')

/** For `access.admin` (who may open the admin panel), which must return a boolean. */
export const canAccessAdmin = ({ req: { user } }: { req: PayloadRequest }): boolean =>
  hasRole(user, 'admin', 'editor')
