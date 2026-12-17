/**
 * Generate functions for @payloadcms/plugin-seo, so the admin's "Auto-generate" buttons
 * and Google preview show what the live page will use.
 */
import { env } from '@/lib/env'

import { isRoutedCollection, pathFor } from './paths'
import {
  absoluteUrl,
  clampDescription,
  clampTitle,
  firstNonEmpty,
  plainTextFromLexical,
  titleWithShopName,
} from './seo.text'

import type { GenerateDescription, GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import type { PayloadRequest } from 'payload'

/** Loose shape shared by every collection with an SEO tab. */
export type SeoDoc = {
  slug?: string | null
  name?: string | null
  title?: string | null
  district?: string | null
  shortDescription?: string | null
  excerpt?: string | null
  intro?: unknown
}

const docName = (doc: SeoDoc) => firstNonEmpty([doc.name, doc.title, doc.district])

const isHome = (collection: string | undefined, doc: SeoDoc) =>
  collection === 'pages' && doc.slug === 'home'

/** Pure: the title the page would get without an explicit SEO title. */
export function suggestTitle(collection: string | undefined, doc: SeoDoc, shopName: string) {
  if (isHome(collection, doc)) return clampTitle(shopName || docName(doc) || '')
  const name = docName(doc)
  return name ? titleWithShopName(name, shopName) : clampTitle(shopName)
}

/** Pure: description from the short description, excerpt or intro text. */
export function suggestDescription(doc: SeoDoc): string {
  const text = firstNonEmpty([doc.shortDescription, doc.excerpt, plainTextFromLexical(doc.intro)])
  return text ? clampDescription(text) : ''
}

/** Pure: the page's absolute URL, or the site root for collections without pages. */
export function suggestURL(collection: string | undefined, doc: SeoDoc, siteUrl: string): string {
  if (!collection || !isRoutedCollection(collection) || !doc.slug) return absoluteUrl(siteUrl, '/')
  return absoluteUrl(siteUrl, pathFor(collection, doc.slug))
}

async function shopNameFor(req: PayloadRequest): Promise<string> {
  try {
    const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req })
    return settings.shopName ?? ''
  } catch {
    return ''
  }
}

export const generateTitle: GenerateTitle<SeoDoc> = async ({ collectionSlug, doc, req }) =>
  suggestTitle(collectionSlug, doc, await shopNameFor(req))

export const generateDescription: GenerateDescription<SeoDoc> = ({ doc }) => suggestDescription(doc)

export const generateURL: GenerateURL<SeoDoc> = ({ collectionSlug, doc }) =>
  suggestURL(collectionSlug, doc, env.NEXT_PUBLIC_SITE_URL)
