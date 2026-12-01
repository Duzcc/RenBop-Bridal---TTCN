import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE } from '../../fixtures/env';
import { CartPage } from '../../pages/CartPage';
import { digits, findProductInStock } from '../../fixtures/api';

/** SC07 – Bổ sung ở bản cải tiến v2: giá trị biên dưới của số lượng trong giỏ */
test.use({ storageState: STORAGE.customer });

test.describe('SC07 - Giỏ hàng (biên) @SC07', () => {
  test('TC45 - Giảm số lượng khi đang ở biên dưới (1)', async ({ page }) => {
    const stock = await findProductInStock(1);
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('cartItems'));
    await page.goto(`/products/${stock.product.id}`);
    await page.getByRole('button', { name: 'Mua Đứt' }).click();
    await page.getByRole('button', { name: stock.size, exact: true }).click();
    await page.locator('#add-to-cart-btn').click();
    const cart = new CartPage(page);
    await cart.goto();
    await expect(cart.quantity).toHaveText('1');
    await cart.quantity.locator('xpath=preceding-sibling::button[1]').click();
    await page.waitForTimeout(300);
    const qty = (await cart.quantity.innerText()).trim();
    const sub = (await cart.subtotal.innerText()).trim();
    actual(`Bấm giảm khi số lượng = 1 → số lượng ${qty}; tạm tính "${sub}" (P = ${stock.price}); sản phẩm vẫn trong giỏ`);
    await expect(cart.quantity).toHaveText('1');
    expect(digits(sub)).toBe(String(stock.price));
    await page.evaluate(() => localStorage.removeItem('cartItems'));
  });
});
