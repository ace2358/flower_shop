import { expect, test, type Page } from '@playwright/test'

async function jsonLdTypes(page: Page): Promise<unknown[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents()
  return raw.flatMap((t) => {
    const parsed = JSON.parse(t) as { '@type': unknown } | { '@type': unknown }[]
    return (Array.isArray(parsed) ? parsed : [parsed]).map((b) => b['@type'])
  })
}

test.describe('Catalog pages (seeded data)', () => {
  test('product page: h1, price, order contact, category links, Product JSON-LD', async ({
    page,
  }) => {
    const response = await page.goto('/san-pham/bo-hong-pastel')
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bó hồng pastel')
    await expect(page.getByText(/\d{1,3}(\.\d{3})+\s₫/).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Đặt mẫu này' })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Danh mục của mẫu này' }).getByRole('link').first(),
    ).toHaveAttribute('href', /^\/hoa\//)
    expect(await jsonLdTypes(page)).toEqual(
      expect.arrayContaining(['Product', 'BreadcrumbList', 'Florist']),
    )
  })

  test('category page: products link to product pages, FAQPage JSON-LD', async ({ page }) => {
    await page.goto('/hoa/hoa-sinh-nhat')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hoa sinh nhật')
    const firstCard = page.locator('main article a[href^="/san-pham/"]').first()
    await expect(firstCard).toBeVisible()
    await firstCard.click()
    await expect(page).toHaveURL(/\/san-pham\//)
    await page.goto('/hoa/hoa-sinh-nhat')
    expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(['FAQPage', 'BreadcrumbList']))
  })

  test('district page shows the fee and same-day cutoff', async ({ page }) => {
    await page.goto('/giao-hoa/quan-1')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Giao hoa tận nơi Quận 1')
    await expect(page.getByText(/Đặt trước \d{2}:\d{2}/)).toBeVisible()
    await expect(page.locator('main article').first()).toBeVisible()
  })

  test('unknown product and category slugs return 404', async ({ page }) => {
    expect((await page.goto('/san-pham/khong-co-mau-nay'))?.status()).toBe(404)
    expect((await page.goto('/hoa/khong-co-muc-nay'))?.status()).toBe(404)
  })

  test('pages have no horizontal scroll on phones', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile layout check')
    for (const path of ['/san-pham/bo-hong-pastel', '/hoa/hoa-sinh-nhat', '/giao-hoa/quan-1']) {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
})
