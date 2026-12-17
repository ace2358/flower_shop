import type { ImageView } from '@/features/content/media.mapper'

/** Site-wide values every page's metadata falls back to. */
export type SiteSeoDefaults = {
  /** Absolute origin without trailing slash, e.g. https://example.vn */
  siteUrl: string
  shopName: string
  /** Absolute or site-relative URL of the default 1200×630 share image. */
  defaultOgImageUrl: string | null
  /** SITE_INDEXABLE; false adds noindex to every page. */
  indexable: boolean
}

/** One page's SEO input. Candidates are tried in order; the first non-empty wins. */
export type SeoInput = {
  /** Site-relative path, e.g. '/san-pham/bo-hong-do' or '/'. */
  path: string
  /** Title candidates: SEO meta title first, then the doc's name/title. */
  titles: (string | null | undefined)[]
  /** Description candidates: meta description, short description/excerpt, intro text. */
  descriptions: (string | null | undefined)[]
  /** Image candidates: SEO meta image, then product/hero image. */
  images?: (ImageView | null | undefined)[]
  type?: 'website' | 'article'
  /** Home page: the title is the shop name, without " | shopName". */
  isHome?: boolean
  /** Keep this page out of search results (search, order success). */
  noindex?: boolean
  publishedTime?: string | null
  modifiedTime?: string | null
}
