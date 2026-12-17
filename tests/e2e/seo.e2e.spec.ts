import { expect, test, type Page } from '@playwright/test'

/** Every JSON-LD block on the page, parsed (fails the test if any block is invalid JSON). */
async function jsonLdBlocks(page: Page): Promise<Record<string, unknown>[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents()
  return raw.flatMap((text) => {
    const parsed = JSON.parse(text) as Record<string, unknown> | Record<string, unknown>[]
    return Array.isArray(parsed) ? parsed : [parsed]
  })
}

const types = (blocks: Record<string, unknown>[]) => blocks.map((b) => b['@type'])

test.describe('SEO metadata (seeded data)', () => {
  test('home page has a title, canonical, OG and Florist JSON-LD', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/\S/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toMatch(/^https?:\/\/[^/]+\/?$/)
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'vi_VN')
    // CI and dev run with SITE_INDEXABLE=false.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    expect(types(await jsonLdBlocks(page))).toContain('Florist')
  })

  test('a blog post has article metadata and BlogPosting + breadcrumbs', async ({ page }) => {
    const path = '/posts/chon-hoa-sinh-nhat-theo-tinh-cach'
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page).toHaveTitle(/^Chọn hoa sinh nhật theo tính cách người nhận/)
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toMatch(
      new RegExp(`${path}$`),
    )
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description?.length ?? 0).toBeGreaterThan(0)
    expect([...(description ?? '')].length).toBeLessThanOrEqual(160)
    const blocks = await jsonLdBlocks(page)
    expect(types(blocks)).toEqual(
      expect.arrayContaining(['Florist', 'BlogPosting', 'BreadcrumbList']),
    )
  })

  test('sitemap.xml lists seeded content from the database', async ({ request }) => {
    const response = await request.get('/sitemap.xml')
    expect(response.status()).toBe(200)
    const xml = await response.text()
    for (const path of [
      '/san-pham/bo-hong-pastel',
      '/hoa/hoa-sinh-nhat',
      '/posts/chon-hoa-sinh-nhat-theo-tinh-cach',
      '/giao-hoa/',
    ]) {
      expect(xml).toContain(path)
    }
    expect(xml).toContain('<image:loc>')
  })

  test('robots.txt blocks everything when the site is not indexable', async ({ request }) => {
    const response = await request.get('/robots.txt')
    expect(response.status()).toBe(200)
    expect(await response.text()).toMatch(/Disallow: \/\s*$/m)
  })
})
