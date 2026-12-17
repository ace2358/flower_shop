import { isRoutedCollection, pathFor } from '@/features/seo/paths'

/** A link from a CMS link field, resolved to an href. */
export type NavLinkView = { label: string; href: string; newTab: boolean }

type LinkField = {
  type?: 'reference' | 'custom' | null
  label?: string | null
  newTab?: boolean | null
  url?: string | null
  reference?: { relationTo: string; value: unknown } | null
}

/** href for a CMS link field, using the shared URL map. Null when it can't be resolved. */
export function linkHref(link: LinkField | null | undefined): string | null {
  if (!link) return null
  if (link.type === 'reference') {
    const ref = link.reference
    const slug =
      ref && typeof ref.value === 'object' && ref.value !== null
        ? (ref.value as { slug?: string | null }).slug
        : null
    return ref && slug && isRoutedCollection(ref.relationTo) ? pathFor(ref.relationTo, slug) : null
  }
  return link.url?.trim() || null
}

export function toNavLinks(items: { link?: LinkField | null }[] | null | undefined): NavLinkView[] {
  return (items ?? []).flatMap(({ link }) => {
    const href = linkHref(link)
    const label = link?.label?.trim()
    return href && label ? [{ label, href, newTab: Boolean(link?.newTab) }] : []
  })
}
