import { draftMode } from 'next/headers'
import { type RequiredDataFromCollectionSlug } from 'payload'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { homeStatic } from '@/features/content/home-static'
import { toImageView } from '@/features/content/media.mapper'
import { getPageBySlug, listPageSlugs } from '@/features/content/page.service'
import { jsonLd } from '@/features/seo/json-ld'
import { JsonLd } from '@/features/seo/JsonLd'
import { pathFor } from '@/features/seo/paths'
import { pageMetadata, siteUrl } from '@/features/seo/seo.service'
import { RenderHero } from '@/heros/RenderHero'

import PageClient from './page.client'

import type { Metadata } from 'next'

export async function generateStaticParams() {
  return (await listPageSlugs()).map((slug) => ({ slug }))
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await getPageBySlug(decodedSlug, draft)

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article className="pt-16 pb-24">
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      {slug !== 'home' && (
        <JsonLd
          data={jsonLd.breadcrumbs(
            [
              { name: 'Trang chủ', path: '/' },
              { name: page.title, path: pathFor('pages', decodedSlug) },
            ],
            siteUrl(),
          )}
        />
      )}

      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const { isEnabled: draft } = await draftMode()
  const page = await getPageBySlug(decodedSlug, draft)

  const isHome = decodedSlug === 'home'
  return pageMetadata({
    path: pathFor('pages', decodedSlug),
    // Home: only an explicit SEO title; otherwise the shop name is the title.
    titles: isHome ? [page?.meta?.title] : [page?.meta?.title, page?.title],
    descriptions: [page?.meta?.description],
    images: [toImageView(page?.meta?.image)],
    isHome,
  })
}
