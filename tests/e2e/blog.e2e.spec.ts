import { expect, test } from '@playwright/test'

test.describe('Blog (seeded data)', () => {
  test('blog index lists posts with links to /blog/<slug>', async ({ page }) => {
    const response = await page.goto('/blog')
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog hoa tươi')
    await expect(page.locator('main a[href^="/blog/"]').first()).toBeVisible()
  })

  test('post page shows related products', async ({ page }) => {
    await page.goto('/blog/chon-hoa-sinh-nhat-theo-tinh-cach')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Chọn hoa sinh nhật theo tính cách người nhận',
    )
    const related = page.getByRole('region', { name: 'Mẫu hoa gợi ý' })
    await expect(related.locator('a[href^="/san-pham/"]').first()).toBeVisible()
  })

  test('old /posts URLs redirect permanently to /blog', async ({ request }) => {
    const res = await request.get('/posts/chon-hoa-sinh-nhat-theo-tinh-cach', {
      maxRedirects: 0,
    })
    expect(res.status()).toBe(308)
    expect(res.headers()['location']).toMatch(/\/blog\/chon-hoa-sinh-nhat-theo-tinh-cach$/)
  })
})
