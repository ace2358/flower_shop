import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { draftMode } from 'next/headers'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { ContactBar, hasContactChannels } from '@/components/layout/ContactBar'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { getLayoutData } from '@/features/content/layout.service'
import { JsonLd } from '@/features/seo/JsonLd'
import { getFloristJsonLd } from '@/features/seo/seo.service'
import { getServerSideURL } from '@/utilities/getURL'
import { cn } from '@/utilities/ui'

import type { Metadata } from 'next'

import './globals.css'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()
  const [floristLd, layout] = await Promise.all([getFloristJsonLd(), getLayoutData()])

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="vi" suppressHydrationWarning>
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <a
          href="#noi-dung"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:shadow"
        >
          Bỏ qua, đến nội dung chính
        </a>
        <JsonLd data={floristLd} />
        <AdminBar adminBarProps={{ preview: isEnabled }} />
        <SiteHeader shopName={layout.shopName} nav={layout.headerNav} />
        <main id="noi-dung" className="flex-1">
          {children}
        </main>
        <SiteFooter {...layout} />
        <ContactBar contact={layout.contact} />
        {/* Room so the fixed mobile contact bar never covers the footer. */}
        {hasContactChannels(layout.contact) && <div aria-hidden className="h-16 md:hidden" />}
      </body>
    </html>
  )
}

// Per-page title, description, canonical and OG come from features/seo (buildMetadata).
export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
}
