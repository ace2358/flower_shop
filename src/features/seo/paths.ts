/**
 * Single map of public URL prefixes per collection. Canonicals, the sitemap, admin preview
 * and on-publish revalidation all read this, so a URL change touches one file (plus a
 * redirect for anything already published).
 */
export const PATH_PREFIX = {
  pages: '',
  posts: '/posts',
  categories: '/hoa',
  products: '/san-pham',
  'delivery-areas': '/giao-hoa',
} as const

export type RoutedCollection = keyof typeof PATH_PREFIX

export const isRoutedCollection = (slug: string): slug is RoutedCollection =>
  Object.prototype.hasOwnProperty.call(PATH_PREFIX, slug)

/** Site-relative path for a document, e.g. pathFor('products', 'bo-hong') → '/san-pham/bo-hong'. */
export function pathFor(collection: RoutedCollection, slug: string): string {
  if (collection === 'pages' && slug === 'home') return '/'
  return `${PATH_PREFIX[collection]}/${encodeURIComponent(slug)}`
}
