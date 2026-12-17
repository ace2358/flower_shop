import { toTelHref } from '@/features/content/contact'
import type { LayoutView } from '@/features/content/layout.service'
import { pathFor } from '@/features/seo/paths'

import { NavLink } from './SiteHeader'

type Props = Pick<
  LayoutView,
  'shopName' | 'contact' | 'address' | 'openingHours' | 'footerNav' | 'policies' | 'districts'
>

export function SiteFooter(props: Props) {
  const { shopName, contact, address, openingHours, footerNav, policies, districts } = props
  return (
    <footer className="mt-auto border-t border-border bg-muted">
      <div className="container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <section aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="mb-3 font-semibold">
            {shopName}
          </h2>
          <address className="space-y-1 text-sm not-italic">
            {address && <p>{address}</p>}
            {contact.hotline && (
              <p>
                Hotline:{' '}
                <a className="underline" href={toTelHref(contact.hotline)}>
                  {contact.hotline}
                </a>
              </p>
            )}
          </address>
          {openingHours.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm" aria-label="Giờ mở cửa">
              {openingHours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </section>

        {districts.length > 0 && (
          <FooterList
            id="footer-districts"
            title="Giao hoa tận nơi"
            items={districts.map((d) => ({
              label: d.name,
              href: pathFor('delivery-areas', d.slug),
              newTab: false,
            }))}
          />
        )}
        {footerNav.length > 0 && <FooterList id="footer-nav" title="Khám phá" items={footerNav} />}
        {policies.length > 0 && (
          <FooterList id="footer-policies" title="Chính sách" items={policies} />
        )}
      </div>
      <p className="container pb-8 text-xs text-muted-foreground">
        © {new Date().getFullYear()} {shopName}
      </p>
    </footer>
  )
}

function FooterList({
  id,
  title,
  items,
}: {
  id: string
  title: string
  items: Props['footerNav']
}) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="mb-1 font-semibold">
        {title}
      </h2>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <NavLink item={item} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
