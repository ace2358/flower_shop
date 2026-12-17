import { expect, test } from '@playwright/test'

test.describe('Layout', () => {
  test('header nav, footer districts and a skip link on every page', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Bỏ qua, đến nội dung chính' })).toBeAttached()
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('navigation', { name: 'Giao hoa tận nơi' })).toBeVisible()
    await expect(footer.getByRole('link', { name: 'Quận 1' })).toHaveAttribute(
      'href',
      /\/giao-hoa\//,
    )
  })

  test('contact bar is visible with tap targets of at least 44px', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('navigation', { name: 'Liên hệ nhanh' })
    await expect(bar).toBeVisible()
    const links = bar.getByRole('link')
    await expect(links).toHaveCount(3)
    for (const link of await links.all()) {
      const box = await link.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44)
    }
    await expect(bar.getByRole('link', { name: /Gọi ngay/ })).toHaveAttribute('href', /^tel:/)
  })

  test('mobile menu opens and lists the nav', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'menu button is mobile only')
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Mở menu' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await expect(page.getByRole('button', { name: 'Đóng menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await expect(page.getByRole('link', { name: 'Hoa sinh nhật' }).first()).toBeVisible()
  })
})
