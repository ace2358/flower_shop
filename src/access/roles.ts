import type { User } from '@/payload-types'

/** admin = Manh (everything, incl. users). editor = Mom, Bim (content and orders). */
export const ROLES = ['admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_OPTIONS: { label: string; value: Role }[] = [
  { label: 'Quản trị (admin)', value: 'admin' },
  { label: 'Biên tập (editor)', value: 'editor' },
]

type MaybeUser = Pick<User, 'role'> | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  Boolean(user?.role && roles.includes(user.role))
