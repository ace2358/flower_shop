import Link from 'next/link'

import type { NavLinkView } from '@/features/content/nav'

import { MobileMenu } from './MobileMenu'

type Props = { shopName: string; nav: NavLinkView[] }

/** Sticky top bar: shop name, desktop nav, and a menu button on mobile. */
export function SiteHeader({ shopName, nav }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="container flex min-h-14 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-lg font-semibold text-primary"
        >
          {shopName}
        </Link>
        {nav.length > 0 && (
          <>
            <nav aria-label="Menu chính" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} className="px-3" />
                  </li>
                ))}
              </ul>
            </nav>
            <MobileMenu nav={nav} />
          </>
        )}
      </div>
    </header>
  )
}

export function NavLink({ item, className }: { item: NavLinkView; className?: string }) {
  const external = item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return (
    <Link
      href={item.href}
      className={`inline-flex min-h-11 items-center rounded-md text-sm font-medium hover:bg-accent ${className ?? ''}`}
      {...external}
    >
      {item.label}
    </Link>
  )
}
