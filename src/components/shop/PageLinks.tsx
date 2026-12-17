import Link from 'next/link'

/** Crawlable previous/next page links ("Trang 2/5"). Page 1 is `base`, page n is `${base}/trang/n`. */
export function PageLinks({
  base,
  page,
  totalPages,
}: {
  base: string
  page: number
  totalPages: number
}) {
  if (totalPages <= 1) return null
  const href = (n: number) => (n <= 1 ? base : `${base}/trang/${n}`)
  const link =
    'inline-flex min-h-11 items-center rounded-md border border-border px-4 hover:bg-accent'
  return (
    <nav aria-label="Phân trang" className="flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={link}>
          ← Trang trước
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-muted-foreground">
        Trang {page}/{totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={link}>
          Trang sau →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
