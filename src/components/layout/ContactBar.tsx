import { MessageCircle, MessagesSquare, Phone } from 'lucide-react'

import { toTelHref, type ContactInfo } from '@/features/content/contact'

/** True when at least one channel is set (the layout reserves space for the bar). */
export const hasContactChannels = (c: ContactInfo) =>
  Boolean(c.zaloUrl || c.messengerUrl || c.hotline)

/**
 * Always-reachable contact buttons: a full-width bar fixed to the bottom on phones, a
 * floating group on desktop. Channels that aren't set are hidden.
 */
export function ContactBar({ contact }: { contact: ContactInfo }) {
  if (!hasContactChannels(contact)) return null
  const { zaloUrl, messengerUrl, hotline } = contact
  const item =
    'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-3 text-xs font-medium md:min-h-11 md:flex-row md:gap-2 md:rounded-full md:text-sm'
  const external = { target: '_blank', rel: 'noopener noreferrer' }

  return (
    <nav
      aria-label="Liên hệ nhanh"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:right-6 md:bottom-6 md:rounded-full md:border md:p-1 md:shadow-lg"
    >
      <ul className="flex md:gap-1">
        {zaloUrl && (
          <li className="flex flex-1">
            <a href={zaloUrl} {...external} className={`${item} text-[#0068ff] hover:bg-accent`}>
              <MessageCircle aria-hidden className="size-5" />
              <span>Zalo</span>
              <span className="sr-only"> (nhắn tin cho shop, mở tab mới)</span>
            </a>
          </li>
        )}
        {messengerUrl && (
          <li className="flex flex-1">
            <a
              href={messengerUrl}
              {...external}
              className={`${item} text-[#0866ff] hover:bg-accent`}
            >
              <MessagesSquare aria-hidden className="size-5" />
              <span>Messenger</span>
              <span className="sr-only"> (nhắn tin cho shop, mở tab mới)</span>
            </a>
          </li>
        )}
        {hotline && (
          <li className="flex flex-1">
            <a
              href={toTelHref(hotline)}
              className={`${item} bg-primary text-primary-foreground hover:opacity-90`}
            >
              <Phone aria-hidden className="size-5" />
              <span>Gọi ngay</span>
              <span className="sr-only"> {hotline}</span>
            </a>
          </li>
        )}
      </ul>
    </nav>
  )
}
