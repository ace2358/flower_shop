/**
 * Select options for products (admin fields and storefront labels share these).
 * TODO(manh): confirm the flower and colour lists with Mom (plan Q5). Values are stored, so
 * add new options freely, but rename/remove only with a migration.
 */
export const FLOWER_OPTIONS = [
  { label: 'Hoa hồng', value: 'hoa-hong' },
  { label: 'Hoa cúc', value: 'hoa-cuc' },
  { label: 'Lan hồ điệp', value: 'lan-ho-diep' },
  { label: 'Hoa ly', value: 'hoa-ly' },
  { label: 'Hướng dương', value: 'huong-duong' },
  { label: 'Cẩm chướng', value: 'cam-chuong' },
  { label: 'Đồng tiền', value: 'dong-tien' },
  { label: 'Cát tường', value: 'cat-tuong' },
  { label: 'Tulip', value: 'tulip' },
  { label: 'Baby', value: 'baby' },
  { label: 'Khác', value: 'khac' },
]

export const COLOR_OPTIONS = [
  { label: 'Đỏ', value: 'do' },
  { label: 'Hồng', value: 'hong' },
  { label: 'Trắng', value: 'trang' },
  { label: 'Vàng', value: 'vang' },
  { label: 'Cam', value: 'cam' },
  { label: 'Tím', value: 'tim' },
  { label: 'Xanh', value: 'xanh' },
  { label: 'Nhiều màu', value: 'nhieu-mau' },
]

export const SIZE_OPTIONS = [
  { label: 'Nhỏ (S)', value: 'S' },
  { label: 'Vừa (M)', value: 'M' },
  { label: 'Lớn (L)', value: 'L' },
]

type Option = { label: string; value: string }

const labelsOf = (options: Option[], values: readonly string[] | null | undefined): string[] =>
  (values ?? []).map((v) => options.find((o) => o.value === v)?.label ?? v)

export const flowerLabels = (values: readonly string[] | null | undefined) =>
  labelsOf(FLOWER_OPTIONS, values)
export const colorLabels = (values: readonly string[] | null | undefined) =>
  labelsOf(COLOR_OPTIONS, values)
export const sizeLabel = (value: string | null | undefined) =>
  value ? (labelsOf(SIZE_OPTIONS, [value])[0] ?? null) : null
