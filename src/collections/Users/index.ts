import { adminOrSelf } from '../../access/adminOrSelf'
import { isAdmin, isAdminFieldLevel } from '../../access/isAdmin'
import { canAccessAdmin } from '../../access/isEditorOrAdmin'
import { ROLE_OPTIONS } from '../../access/roles'

import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

/** The very first user (created from /admin on a fresh database) becomes admin. */
const makeFirstUserAdmin: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data
  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  return totalDocs === 0 ? { ...data, role: 'admin' } : data
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Người dùng', plural: 'Người dùng' },
  access: {
    admin: canAccessAdmin,
    create: isAdmin,
    delete: isAdmin,
    read: adminOrSelf,
    update: adminOrSelf,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
  },
  auth: true,
  hooks: {
    beforeChange: [makeFirstUserAdmin],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      options: ROLE_OPTIONS,
      defaultValue: 'editor',
      required: true,
      saveToJWT: true,
      access: {
        // Only admins can grant or change roles, so editors can't promote themselves.
        create: isAdminFieldLevel,
        update: isAdminFieldLevel,
      },
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
