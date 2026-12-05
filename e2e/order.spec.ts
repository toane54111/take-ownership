import { expect, test } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  // 1. Home page loads and shows products
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Refurbished')

  // 2. Find first in-stock product card and click it
  const productLink = page.locator('article').filter({ hasNot: page.locator('text=Sold out') }).first().locator('..')
  await productLink.click()

  // Wait for product detail page
  await page.waitForURL(/\/products\//)
  await expect(page.locator('[data-testid="product-add-to-cart"]')).toBeVisible()

  // Record the product ID for stock check
  const url = page.url()
  const productId = url.split('/products/')[1]

  // Get current stock from API before order
  const beforeRes = await page.request.get(`http://localhost:8000/products/${productId}`)
  const beforeProduct = await beforeRes.json()
  const stockBefore: number = beforeProduct.stock

  // 3. Add to cart (qty = 1)
  const addBtn = page.locator('[data-testid="product-add-to-cart"]')
  await expect(addBtn).not.toBeDisabled()
  await addBtn.click()

  // 4. We're redirected to cart
  await page.waitForURL('/cart')
  await expect(page.locator('h1')).toContainText('Cart')

  // 5. Proceed to checkout
  await page.locator('button', { hasText: 'Checkout' }).click()
  await page.waitForURL('/checkout')

  // 6. Fill in customer details
  await page.locator('[data-testid="checkout-name"]').fill('Nguyen Van A')
  await page.locator('[data-testid="checkout-phone"]').fill('0901234567')
  await page.locator('[data-testid="checkout-email"]').fill('test@example.com')
  await page.locator('[data-testid="checkout-address"]').fill('123 Test Street, Ho Chi Minh City')

  // 7. Place order
  await page.locator('[data-testid="checkout-submit"]').click()

  // 8. Confirmation page shows order code
  await page.waitForURL('/confirmation')
  const codeEl = page.locator('[data-testid="confirmation-code"]')
  await expect(codeEl).toBeVisible()
  const orderCode = await codeEl.textContent()
  expect(orderCode).toBeTruthy()
  expect(orderCode!.trim().length).toBeGreaterThan(0)

  // 9. Stock decremented
  const afterRes = await page.request.get(`http://localhost:8000/products/${productId}`)
  const afterProduct = await afterRes.json()
  const stockAfter: number = afterProduct.stock
  expect(stockAfter).toBe(stockBefore - 1)
})
