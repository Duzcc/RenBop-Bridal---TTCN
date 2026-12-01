import { test, expect, devices, Page } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { ACCOUNTS } from '../../fixtures/env';
import { LoginPage } from '../../pages/LoginPage';
import { CartPage } from '../../pages/CartPage';
import { digits, findProductInStock } from '../../fixtures/api';
import { paceAuthCalls } from '../../fixtures/api';

/** SC10 – Giao diện trên thiết bị di động (BR16): không cuộn ngang, điều hướng và thao tác chính dùng được ở màn hình nhỏ */
const { defaultBrowserType: _a, ...PIXEL7 } = devices['Pixel 7'];
const { defaultBrowserType: _b, ...IPHONE13 } = devices['iPhone 13'];

const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));

test.describe('SC10 - Giao diện di động @SC10', () => {
  test.describe('Pixel 7', () => {
    test.use(PIXEL7);

    test('TC49 - Trang chủ và menu điều hướng trên điện thoại', async ({ page }) => {
      await page.goto('/');
      const { sw, cw } = await noHorizontalScroll(page);
      expect(sw, 'Trang không được rộng hơn màn hình (cuộn ngang)').toBeLessThanOrEqual(cw + 1);

      const menu = page.getByRole('button', { name: 'Mở menu' });
      await expect(menu).toBeVisible();
      await menu.click();
      const link = page.getByRole('link', { name: /bộ sưu tập|collection/i }).first();
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box!.x + box!.width).toBeLessThanOrEqual(cw + 1);
      actual(`Pixel 7 (${cw}px): scrollWidth=${sw}, clientWidth=${cw}; nút "Mở menu" hiển thị, menu mở ra có liên kết "${(await link.innerText()).trim()}" nằm trong màn hình`);
    });

    test('TC51 - Đăng nhập trên điện thoại', async ({ page }) => {
      const login = new LoginPage(page);
      await login.goto();
      const { sw, cw } = await noHorizontalScroll(page);
      expect(sw).toBeLessThanOrEqual(cw + 1);
      for (const el of [login.email, login.password, login.submit]) {
        const b = await el.boundingBox();
        expect(b!.x).toBeGreaterThanOrEqual(0);
        expect(b!.x + b!.width).toBeLessThanOrEqual(cw + 1);
      }
      const h = (await login.submit.boundingBox())!.height;
      expect(h, 'Nút bấm đủ lớn cho thao tác chạm (≥ 44px)').toBeGreaterThanOrEqual(44);
      await login.fill(ACCOUNTS.customer.email, ACCOUNTS.customer.password);
      await paceAuthCalls();
      const res = await login.submitAndWait();
      expect(res.status()).toBe(200);
      await expect(page).not.toHaveURL(/\/login/);
      actual(`Pixel 7: form nằm trọn trong ${cw}px, nút đăng nhập cao ${Math.round(h)}px; POST /api/auth/login → ${res.status()}, chuyển tới ${new URL(page.url()).pathname}`);
    });
  });

  test.describe('iPhone 13 (kích thước màn hình, chạy trên Chromium)', () => {
    test.use(IPHONE13);

    test('TC50 - Thêm vào giỏ và xem giỏ hàng trên điện thoại', async ({ page }) => {
      const stock = await findProductInStock(1);
      await page.goto('/');
      await page.evaluate(() => localStorage.removeItem('cartItems'));
      await page.goto(`/products/${stock.product.id}`);
      const { sw, cw } = await noHorizontalScroll(page);
      expect(sw).toBeLessThanOrEqual(cw + 1);
      await page.getByRole('button', { name: 'Mua Đứt' }).click();
      await page.getByRole('button', { name: stock.size, exact: true }).click();
      const add = page.locator('#add-to-cart-btn');
      await add.scrollIntoViewIfNeeded();
      await expect(add).toBeInViewport();
      await add.tap();
      const cart = new CartPage(page);
      await expect(cart.badge()).toHaveText('1');
      await cart.goto();
      await expect(cart.quantity).toHaveText('1');
      expect(digits(await cart.subtotal.innerText())).toBe(String(stock.price));
      const cartSize = await noHorizontalScroll(page);
      expect(cartSize.sw).toBeLessThanOrEqual(cartSize.cw + 1);
      actual(`iPhone 13 (${cw}px): trang sản phẩm scrollWidth=${sw}; chạm "Thêm vào giỏ" → biểu tượng giỏ = 1; giỏ hàng tạm tính "${(await cart.subtotal.innerText()).trim()}", scrollWidth=${cartSize.sw}`);
    });
  });
});
