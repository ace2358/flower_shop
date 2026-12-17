import { slugField as payloadSlugField, ValidationError } from 'payload'

import { slugify } from '@/lib/slug'

import type { FieldHook, RowField, TextField } from 'payload'

type SlugFieldOptions = {
  /** Field the slug is generated from, e.g. 'name' or 'title'. */
  from: string
  /**
   * Public URL prefix of this collection, e.g. '/san-pham'. Used to check for a redirect
   * before allowing a published slug to change.
   */
  pathPrefix: string
}

/**
 * Lets a published document's slug change only when a redirect from the old URL exists
 * (CLAUDE.md §0.4). Seeds and migrations can bypass it with `context.allowSlugChange`.
 */
export const guardPublishedSlug =
  (pathPrefix: string): FieldHook =>
  async ({ value, originalDoc, req, context, path }) => {
    const oldSlug: unknown = originalDoc?.slug
    if (
      context.allowSlugChange ||
      originalDoc?._status !== 'published' ||
      typeof oldSlug !== 'string' ||
      value === oldSlug
    ) {
      return value
    }

    const from = `${pathPrefix}/${oldSlug}`.replace(/^\/\//, '/')
    const { totalDocs } = await req.payload.count({
      collection: 'redirects',
      where: { from: { equals: from } },
      req,
    })
    if (totalDocs > 0) return value

    throw new ValidationError({
      errors: [
        {
          path: path.join('.'),
          message: `Trang đã xuất bản nên không đổi đường dẫn được. Hãy tạo chuyển hướng (Redirects) từ "${from}" trước.`,
        },
      ],
    })
  }

/** Payload's slug field with Vietnamese-aware slugify and a published-slug guard. */
export function slugField({ from, pathPrefix }: SlugFieldOptions): RowField {
  return payloadSlugField({
    useAsSlug: from,
    slugify: ({ valueToSlugify }) =>
      typeof valueToSlugify === 'string' ? slugify(valueToSlugify) : undefined,
    overrides: (row) => {
      row.fields = row.fields.map((field) => {
        if (field.type !== 'text' || field.name !== 'slug') return field
        const text: TextField = {
          ...field,
          label: 'Đường dẫn (slug)',
          hooks: {
            ...field.hooks,
            beforeChange: [...(field.hooks?.beforeChange ?? []), guardPublishedSlug(pathPrefix)],
          },
        }
        return text
      })
      return row
    },
  })
}
