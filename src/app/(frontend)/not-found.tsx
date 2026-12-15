import Link from 'next/link'

import { ContactLinks } from '@/components/layout/ContactLinks'
import { Button } from '@/components/ui/button'
import { FALLBACK_CONTACT } from '@/features/content'

export default function NotFound() {
  return (
    <main className="container py-20">
      <div className="prose max-w-none">
        <p className="text-sm text-muted-foreground">Lỗi 404</p>
        <h1 className="mb-2">Không tìm thấy trang</h1>
        <p className="mb-6">
          Trang bạn tìm có thể đã đổi địa chỉ hoặc không còn nữa. Bạn có thể quay về trang chủ hoặc
          nhắn cho shop để được tư vấn mẫu hoa.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <Button asChild className="min-h-11 w-fit">
          <Link href="/">Về trang chủ</Link>
        </Button>
        {/* TODO(manh): read contact from SiteSettings (Phase 2) */}
        <ContactLinks contact={FALLBACK_CONTACT} />
      </div>
    </main>
  )
}
