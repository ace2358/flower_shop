import { Faq } from '@/components/shop/Faq'
import { jsonLd } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import type { FaqBlock as Props } from '@/payload-types'

/** Landing FAQ: visible questions plus FAQPage JSON-LD. */
export function FaqBlock({ heading, items, id }: Props & { id?: string | null }) {
  const faq = (items ?? []).map(({ question, answer }) => ({ question, answer }))
  return (
    <div className="container max-w-3xl">
      <JsonLd data={jsonLd.faq(faq)} />
      <Faq items={faq} title={heading} headingId={`faq-${id ?? 'block'}`} />
    </div>
  )
}
