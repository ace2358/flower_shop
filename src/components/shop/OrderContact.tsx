import { ContactLinks } from '@/components/layout/ContactLinks'
import type { ContactInfo } from '@/features/content/contact'

/** "How to order" box on the product page until the order form ships (Phase 5). */
export function OrderContact({
  contact,
  productName,
}: {
  contact: ContactInfo
  productName: string
}) {
  return (
    <section aria-labelledby="dat-hoa" className="space-y-3 rounded-lg border border-border p-4">
      <h2 id="dat-hoa" className="font-semibold">
        Đặt mẫu này
      </h2>
      <p className="text-sm text-muted-foreground">
        Nhắn shop tên mẫu “{productName}”, ngày giờ và địa chỉ giao, shop sẽ báo giá và xác nhận
        ngay.
      </p>
      {/* TODO(manh): add the "Đặt hoa" button to /dat-hoa?sp=<slug> when the order form ships (Phase 5). */}
      <ContactLinks contact={contact} />
    </section>
  )
}
