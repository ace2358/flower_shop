import type { FaqItemView } from '@/features/catalog/catalog.types'

type Props = { items: FaqItemView[]; title?: string; headingId?: string }

/** Questions and answers with native <details>: accessible, no JavaScript. */
export function Faq({ items, title = 'Câu hỏi thường gặp', headingId = 'faq' }: Props) {
  const valid = items.filter((i) => i.question.trim() && i.answer.trim())
  if (!valid.length) return null
  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h2 id={headingId} className="text-xl font-semibold">
        {title}
      </h2>
      <div className="divide-y divide-border rounded-lg border border-border">
        {valid.map((item) => (
          <details key={item.question} className="group px-4">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {item.question}
              <span aria-hidden className="transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-4 text-muted-foreground whitespace-pre-line">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
