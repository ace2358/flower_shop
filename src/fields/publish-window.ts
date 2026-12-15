import type { DateField } from 'payload'

type WindowData = { availableFrom?: string | null; availableTo?: string | null }

export const validatePublishWindow = (data: WindowData): true | string => {
  const { availableFrom, availableTo } = data
  if (availableFrom && availableTo && new Date(availableFrom) > new Date(availableTo)) {
    return 'Ngày kết thúc phải sau ngày bắt đầu.'
  }
  return true
}

/** Optional availability window, e.g. for Tết or Valentine products. */
export function publishWindowFields(): DateField[] {
  return [
    {
      name: 'availableFrom',
      type: 'date',
      label: 'Bán từ ngày',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
      },
    },
    {
      name: 'availableTo',
      type: 'date',
      label: 'Bán đến ngày',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
      },
      validate: (_value: unknown, { siblingData }: { siblingData: WindowData }) =>
        validatePublishWindow(siblingData),
    },
  ] as DateField[]
}
