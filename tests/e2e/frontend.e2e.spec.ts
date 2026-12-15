import { expect, test } from '@playwright/test'

test.describe('Frontend smoke', () => {
  test('home page loads with a heading', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('unknown URL returns the Vietnamese 404 page', async ({ page }) => {
    const response = await page.goto('/khong-ton-tai-trang-nay')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Không tìm thấy trang')
    await expect(page.getByRole('link', { name: 'Về trang chủ' })).toBeVisible()
  })

  test('responses carry a request id and security headers', async ({ page }) => {
    const response = await page.goto('/')
    const headers = response?.headers() ?? {}
    expect(headers['x-request-id']).toBeTruthy()
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
  })
})
