import { revalidatePath, revalidateTag } from 'next/cache'

import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

type Publishable = { slug?: string | null; _status?: 'draft' | 'published' | null }

type Options = {
  /** Public URL prefix, e.g. '/san-pham'. */
  pathPrefix: string
  /** Cache tag for lists and the sitemap, e.g. 'products'. */
  tag: string
  /** List pages that show this collection (e.g. '/blog'), revalidated with the doc. */
  listPaths?: string[]
}

/**
 * Paths to revalidate after a change: the current URL if published, and the previous URL
 * if it was published and the slug or status changed. Pure, for unit tests.
 */
export function pathsToRevalidate(
  pathPrefix: string,
  doc: Publishable,
  previousDoc?: Publishable | null,
): string[] {
  const paths = new Set<string>()
  if (doc._status === 'published' && doc.slug) paths.add(`${pathPrefix}/${doc.slug}`)
  if (
    previousDoc?._status === 'published' &&
    previousDoc.slug &&
    (previousDoc.slug !== doc.slug || doc._status !== 'published')
  ) {
    paths.add(`${pathPrefix}/${previousDoc.slug}`)
  }
  return [...paths]
}

/**
 * On publish, unpublish, slug change or delete: revalidate the doc's page, the home page
 * (featured lists) and the collection tag (lists, sitemap). Never blocks the save.
 */
export function revalidateOnPublish<T extends Publishable>({
  pathPrefix,
  tag,
  listPaths = [],
}: Options) {
  const run = (
    paths: string[],
    logger: { info: (msg: string) => void; error: (o: unknown, msg: string) => void },
  ) => {
    if (paths.length === 0) return
    try {
      for (const path of paths) revalidatePath(path)
      for (const path of ['/', ...listPaths]) revalidatePath(path)
      revalidateTag(tag, 'max')
      logger.info(`Revalidated ${paths.join(', ')} and tag ${tag}`)
    } catch (err) {
      logger.error({ err }, `Revalidation failed for ${paths.join(', ')}`)
    }
  }

  const afterChange: CollectionAfterChangeHook<T & { id: number | string }> = ({
    doc,
    previousDoc,
    req: { payload, context },
  }) => {
    if (!context.disableRevalidate)
      run(pathsToRevalidate(pathPrefix, doc, previousDoc), payload.logger)
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook<T & { id: number | string }> = ({
    doc,
    req: { payload, context },
  }) => {
    if (!context.disableRevalidate && doc?.slug) run([`${pathPrefix}/${doc.slug}`], payload.logger)
    return doc
  }

  return { afterChange, afterDelete }
}
