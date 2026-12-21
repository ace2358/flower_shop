import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

import type { BreadcrumbItem } from '@/features/seo/json-ld'

/** Visible breadcrumbs. Pass the same items to jsonLd.breadcrumbs. The last item is the page. */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Đường dẫn" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.path} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className="text-foreground">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link
                    href={item.path}
                    className="inline-flex min-h-11 items-center hover:underline"
                  >
                    {item.name}
                  </Link>
                  <ChevronRight aria-hidden className="size-4" />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
