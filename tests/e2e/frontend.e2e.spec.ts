import { expect, test } from '@playwright/test'

test.describe('Frontend smoke', () => {
  test('home page loads with a heading', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('unknown URL returns 404', async ({ page }) => {
    const response = await page.goto('/khong-ton-tai-trang-nay')
    expect(response?.status()).toBe(404)
  })
})
