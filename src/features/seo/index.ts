/**
 * SEO: metadata and JSON-LD builders (pure, unit-tested), the URL prefix map, and the
 * <JsonLd> component. Server code loads site defaults via `./seo.service`.
 *
 * Feature module (vertical slice). See CLAUDE.md §3–4.
 */
export { buildMetadata } from './build-metadata'
export { jsonLd, type BreadcrumbItem } from './json-ld'
export { JsonLd } from './JsonLd'
export { pathFor, PATH_PREFIX, type RoutedCollection } from './paths'
export type { SeoInput, SiteSeoDefaults } from './seo.types'
