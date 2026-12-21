import type { NextConfig } from 'next'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  // The blog moved from the template's /posts to /blog (Phase 4). Nothing was indexed under
  // /posts, but keep old links working.
  const blogMoved = [
    { source: '/posts', destination: '/blog', permanent: true },
    { source: '/posts/page/:n', destination: '/blog/trang/:n', permanent: true },
    { source: '/posts/:slug', destination: '/blog/:slug', permanent: true },
  ]

  return [...blogMoved, internetExplorerRedirect]
}
