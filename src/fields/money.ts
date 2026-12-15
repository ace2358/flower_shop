import { formatVND, isVND } from '@/lib/money'

import type { NumberField } from 'payload'

type MoneyFieldOptions = {
  label?: string
  required?: boolean
  description?: string
  overrides?: Partial<NumberField>
}

export const validateVND = (value: unknown, { required }: { required?: boolean } = {}) => {
  if (value === null || value === undefined || value === '') {
    return required ? 'Vui lòng nhập số tiền.' : true
  }
  return isVND(value) || 'Số tiền phải là số nguyên VND, không âm, không có phần lẻ.'
}

/** Integer VND (no decimals). Shown in admin with a formatted preview in the description. */
export function moneyField(name: string, opts: MoneyFieldOptions = {}): NumberField {
  const { label, required = false, description, overrides } = opts
  return {
    name,
    type: 'number',
    label,
    required,
    min: 0,
    admin: {
      step: 1000,
      description: description ?? `Nhập số nguyên VND, ví dụ 450000 (= ${formatVND(450000)}).`,
    },
    validate: (value: unknown) => validateVND(value, { required }),
    ...overrides,
  } as NumberField
}
