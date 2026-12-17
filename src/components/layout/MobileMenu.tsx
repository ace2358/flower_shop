'use client'

import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useId, useState } from 'react'

import type { NavLinkView } from '@/features/content/nav'

/** Disclosure menu for small screens. Closes on navigation. */
export function MobileMenu({ nav }: { nav: NavLinkView[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)
  const id = useId()

  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-md hover:bg-accent"
      >
        {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        <span className="sr-only">{open ? 'Đóng menu' : 'Mở menu'}</span>
      </button>
      <nav
        id={id}
        aria-label="Menu chính"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-background shadow-sm"
      >
        <ul className="container flex flex-col py-2">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex min-h-12 items-center border-b border-border/60 text-base last:border-0"
                {...(item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
