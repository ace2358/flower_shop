'use client'

import Link from 'next/link'
import { useEffect } from 'react'

import { ContactLinks } from '@/components/layout/ContactLinks'
import { Button } from '@/components/ui/button'
import { FALLBACK_CONTACT } from '@/features/content'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
}

/** Friendly page for unexpected errors. Never shows error details to customers. */
export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    // The server already logged the full error; the digest links the two.
    console.error('Page error', error.digest ?? '')
  }, [error])

  return (
    <main className="container py-20">
      <div className="prose max-w-none">
        <h1 className="mb-2">Có lỗi xảy ra</h1>
        <p className="mb-6">
          Xin lỗi, trang đang gặp sự cố. Bạn thử tải lại trang, hoặc nhắn Zalo / gọi cho shop để đặt
          hoa nhanh nhé.
        </p>
        {error.digest && <p className="text-xs text-muted-foreground">Mã lỗi: {error.digest}</p>}
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <Button className="min-h-11" onClick={reset}>
            Thử lại
          </Button>
          <Button asChild className="min-h-11" variant="outline">
            <Link href="/">Về trang chủ</Link>
          </Button>
        </div>
        {/* Client boundary can't load SiteSettings; the layout's ContactBar (Phase 4) shows them. */}
        <ContactLinks contact={FALLBACK_CONTACT} />
      </div>
    </main>
  )
}
