/**
 * JSON-LD builders (schema.org), typed with schema-dts. Pure: pages pass view models and
 * absolute URLs in, render the result with <JsonLd>. Only fields we really have are emitted.
 */
import { isSellableOn } from '@/features/catalog/catalog.mapper'
import type { FaqItemView, ProductView } from '@/features/catalog/catalog.types'
import type { SiteSettingsView } from '@/features/content/site-settings.types'

import { absoluteUrl } from './seo.text'

import type {
  Article,
  BlogPosting,
  BreadcrumbList,
  DayOfWeek,
  FAQPage,
  Florist,
  OpeningHoursSpecification,
  Product,
  WithContext,
} from 'schema-dts'

const CONTEXT = 'https://schema.org' as const

/** Drop keys whose value is null, undefined, '' or []. */
function compact<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length),
    ),
  ) as T
}

/** Stable id so Product/BlogPosting can point at the shop without repeating it. */
export const floristId = (siteUrl: string) => `${absoluteUrl(siteUrl, '/')}#florist`

const DAY: Record<string, DayOfWeek> = {
  Mo: 'https://schema.org/Monday',
  Tu: 'https://schema.org/Tuesday',
  We: 'https://schema.org/Wednesday',
  Th: 'https://schema.org/Thursday',
  Fr: 'https://schema.org/Friday',
  Sa: 'https://schema.org/Saturday',
  Su: 'https://schema.org/Sunday',
}

export function florist(settings: SiteSettingsView, siteUrl: string): WithContext<Florist> {
  const hours: OpeningHoursSpecification[] = settings.openingHours
    .filter((h) => h.days.length && h.opens && h.closes)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => DAY[d]).filter((d): d is DayOfWeek => Boolean(d)),
      opens: h.opens,
      closes: h.closes,
    }))

  return compact({
    '@context': CONTEXT,
    '@type': 'Florist',
    '@id': floristId(siteUrl),
    name: settings.shopName,
    url: absoluteUrl(siteUrl, '/'),
    image: settings.defaultOgImageUrl
      ? absoluteUrl(siteUrl, settings.defaultOgImageUrl)
      : undefined,
    telephone: settings.contact.hotline ?? undefined,
    address: settings.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: 'Thành phố Hồ Chí Minh',
          addressCountry: 'VN',
        }
      : undefined,
    geo: settings.geo
      ? { '@type': 'GeoCoordinates', latitude: settings.geo.lat, longitude: settings.geo.lng }
      : undefined,
    openingHoursSpecification: hours,
    sameAs: [settings.facebookUrl, settings.contact.zaloUrl].filter((u): u is string => Boolean(u)),
    currenciesAccepted: 'VND',
  } satisfies WithContext<Florist>)
}

export function product(
  view: ProductView,
  opts: { url: string; siteUrl: string; shopName: string; now?: Date },
): WithContext<Product> {
  const inStock = view.isAvailable && isSellableOn(view, opts.now)
  return compact({
    '@context': CONTEXT,
    '@type': 'Product',
    name: view.name,
    url: opts.url,
    sku: view.slug,
    image: view.images.map((i) => absoluteUrl(opts.siteUrl, i.sizes.large?.url ?? i.url)),
    description: view.shortDescription ?? undefined,
    brand: opts.shopName ? { '@type': 'Brand', name: opts.shopName } : undefined,
    offers: {
      '@type': 'Offer',
      url: opts.url,
      price: view.price,
      priceCurrency: 'VND',
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': floristId(opts.siteUrl) },
    },
  } satisfies WithContext<Product>)
}

export type BreadcrumbItem = { name: string; path: string }

export function breadcrumbs(items: BreadcrumbItem[], siteUrl: string): WithContext<BreadcrumbList> {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.path),
    })),
  }
}

/** FAQPage, or null when there are no complete question/answer pairs. */
export function faq(items: FaqItemView[]): WithContext<FAQPage> | null {
  const valid = items.filter((i) => i.question.trim() && i.answer.trim())
  if (!valid.length) return null
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: valid.map((i) => ({
      '@type': 'Question',
      name: i.question.trim(),
      acceptedAnswer: { '@type': 'Answer', text: i.answer.trim() },
    })),
  }
}

export type ArticleInput = {
  title: string
  url: string
  description?: string | null
  imageUrls?: string[]
  datePublished?: string | null
  dateModified?: string | null
  authorNames?: string[]
}

export function article(input: ArticleInput, siteUrl: string): WithContext<BlogPosting> {
  return compact({
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: input.title,
    url: input.url,
    mainEntityOfPage: input.url,
    description: input.description ?? undefined,
    image: (input.imageUrls ?? []).map((u) => absoluteUrl(siteUrl, u)),
    datePublished: input.datePublished ?? undefined,
    dateModified: input.dateModified ?? input.datePublished ?? undefined,
    author: (input.authorNames ?? []).map((name) => ({ '@type': 'Person' as const, name })),
    publisher: { '@id': floristId(siteUrl) },
    inLanguage: 'vi',
  } satisfies WithContext<BlogPosting>)
}

export type JsonLdThing = WithContext<Florist | Product | BreadcrumbList | FAQPage | Article>

export const jsonLd = { florist, product, breadcrumbs, faq, article }
