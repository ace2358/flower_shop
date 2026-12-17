import type { Thing, WithContext } from 'schema-dts'

/**
 * JSON for a <script> tag: escapes "<" so content (e.g. a product name containing
 * "</script>") can never close the tag early.
 */
export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, '\\u003c')

/** Renders one or more JSON-LD objects. Nulls are skipped. */
export function JsonLd({
  data,
}: {
  data: WithContext<Thing> | null | (WithContext<Thing> | null)[]
}) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean)
  if (!items.length) return null
  return (
    <script
      type="application/ld+json"
      // reason: JSON-LD must be raw JSON; serializeJsonLd escapes "<".
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(items.length === 1 ? items[0] : items),
      }}
    />
  )
}
