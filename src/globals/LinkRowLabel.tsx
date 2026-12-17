'use client'
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui'

/** Admin row label for link arrays (Header nav, Footer links and policies). */
export const LinkRowLabel: React.FC<RowLabelProps> = () => {
  const row = useRowLabel<{ link?: { label?: string | null } | null }>()
  const label = row?.data?.link?.label
  const n = row.rowNumber !== undefined ? row.rowNumber + 1 : ''
  return <div>{label ? `${n}. ${label}` : `Liên kết ${n}`}</div>
}
