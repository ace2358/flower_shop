import { toTelHref, type ContactInfo } from '@/features/content'
import { cn } from '@/utilities/ui'

type Props = {
  contact: ContactInfo
  className?: string
}

const linkClass =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-border px-4 text-sm font-medium hover:bg-accent'

/** Zalo / Messenger / Call links. Channels without a value are hidden. */
export function ContactLinks({ contact, className }: Props) {
  const { zaloUrl, messengerUrl, hotline } = contact
  if (!zaloUrl && !messengerUrl && !hotline) return null

  return (
    <ul className={cn('flex flex-wrap gap-3', className)} aria-label="Liên hệ shop">
      {zaloUrl && (
        <li>
          <a className={linkClass} href={zaloUrl} rel="noopener noreferrer" target="_blank">
            Nhắn Zalo
          </a>
        </li>
      )}
      {messengerUrl && (
        <li>
          <a className={linkClass} href={messengerUrl} rel="noopener noreferrer" target="_blank">
            Nhắn Messenger
          </a>
        </li>
      )}
      {hotline && (
        <li>
          <a className={linkClass} href={toTelHref(hotline)}>
            Gọi {hotline}
          </a>
        </li>
      )}
    </ul>
  )
}
