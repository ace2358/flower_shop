/**
 * Phase 2 "done when": an editor can create and publish a product with an image, and the
 * public sees it only once published. Uses the editor from `pnpm seed`.
 */
import { expect, test } from '@playwright/test'

import { login } from '../helpers/login'

const editor = {
  email: 'editor@example.com',
  password: process.env.SEED_EDITOR_PASSWORD || 'editor-dev-password',
}

const pixel = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

test.describe('Editor publishes a product', () => {
  test('draft is hidden, published is visible', async ({ playwright, baseURL }) => {
    const api = await playwright.request.newContext({ baseURL })
    const anon = await playwright.request.newContext({ baseURL })

    const loginRes = await api.post('/api/users/login', { data: editor })
    expect(loginRes.ok(), 'run `pnpm seed` first so the editor user exists').toBeTruthy()

    const upload = await api.post('/api/media', {
      multipart: {
        file: { name: 'e2e.png', mimeType: 'image/png', buffer: pixel },
        _payload: JSON.stringify({ alt: 'Ảnh kiểm thử e2e' }),
      },
    })
    expect(upload.ok()).toBeTruthy()
    const mediaId = (await upload.json()).doc.id

    const name = `Hoa e2e ${Date.now()}`
    const created = await api.post('/api/products?draft=true', {
      data: { name, price: 350000, images: [mediaId], _status: 'draft' },
    })
    expect(created.ok()).toBeTruthy()
    const { id, slug } = (await created.json()).doc

    const query = `/api/products?where[slug][equals]=${slug}`
    expect((await (await anon.get(query)).json()).totalDocs).toBe(0)

    // The draft's page is 404 for the public, but visible in draft mode (preview link).
    const path = `/san-pham/${slug}`
    expect((await anon.get(path)).status()).toBe(404)
    const secret = process.env.PREVIEW_SECRET
    if (secret) {
      const preview = await api.get(
        `/next/preview?path=${encodeURIComponent(path)}&previewSecret=${secret}`,
        { maxRedirects: 0 },
      )
      expect([307, 308]).toContain(preview.status())
      const draftPage = await api.get(path)
      expect(draftPage.status()).toBe(200)
      expect(await draftPage.text()).toContain(name)
    }

    const published = await api.patch(`/api/products/${id}`, { data: { _status: 'published' } })
    expect(published.ok()).toBeTruthy()
    expect((await (await anon.get(query)).json()).totalDocs).toBe(1)

    // Clean up
    await api.delete(`/api/products/${id}`)
    await api.delete(`/api/media/${mediaId}`)
    await api.dispose()
    await anon.dispose()
  })

  test('editor can open the product editor in the admin', async ({ page }) => {
    await login({ page, user: editor })
    await page.goto('/admin/collections/products/create')
    await expect(page.locator('input[name="name"]')).toBeVisible()
  })

  test('public cannot list orders', async ({ playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL })
    const res = await anon.get('/api/orders')
    expect(res.status()).toBe(403)
    await anon.dispose()
  })
})
