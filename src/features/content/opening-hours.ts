import type { OpeningHoursView } from './site-settings.types'

const DAY_LABEL: Record<string, string> = {
  Mo: 'Thứ 2',
  Tu: 'Thứ 3',
  We: 'Thứ 4',
  Th: 'Thứ 5',
  Fr: 'Thứ 6',
  Sa: 'Thứ 7',
  Su: 'Chủ nhật',
}
const ORDER = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** ['Mo','Tu','We'] → "Thứ 2 – Thứ 4"; non-consecutive days are listed. Pure. */
export function formatDays(days: string[]): string {
  const sorted = ORDER.filter((d) => days.includes(d))
  if (sorted.length === 7) return 'Hằng ngày'
  const idx = sorted.map((d) => ORDER.indexOf(d))
  const consecutive = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1)
  if (consecutive && sorted.length >= 3)
    return `${DAY_LABEL[sorted[0]]} – ${DAY_LABEL[sorted[sorted.length - 1]]}`
  return sorted.map((d) => DAY_LABEL[d]).join(', ')
}

/** "Thứ 2 – Thứ 6: 07:00–21:00" lines for display. */
export const formatOpeningHours = (rows: OpeningHoursView[]): string[] =>
  rows
    .filter((r) => r.days.length && r.opens && r.closes)
    .map((r) => `${formatDays(r.days)}: ${r.opens}–${r.closes}`)
