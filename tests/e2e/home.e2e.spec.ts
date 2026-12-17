import { expect, test } from '@playwright/test'

test.describe('Home page blocks (seeded data)', () => {
  test('renders the hero h1, product grids, FAQ and testimonials', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Hoa tươi/)
    const featured = page.getByRole('region', { name: 'Mẫu hoa nổi bật' })
    await expect(featured.locator('a[href^="/san-pham/"]').first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Xem tất cả/ })).toHaveAttribute(
      'href',
      '/hoa/hoa-sinh-nhat',
    )
    await expect(page.getByRole('region', { name: 'Câu hỏi thường gặp' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Khách hàng nói gì' })).toBeVisible()
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(ld.some((t) => t.includes('"FAQPage"'))).toBe(true)
  })
})
