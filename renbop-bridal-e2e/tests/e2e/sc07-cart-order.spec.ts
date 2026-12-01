import { test, expect, Page, BrowserContext } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE, ACCOUNTS } from '../../fixtures/env';
import { CartPage } from '../../pages/CartPage';
import { api, json, digits, findProductInStock, tokenOf } from '../../fixtures/api';

/** SC07 – Giỏ hàng và đặt hàng (giao diện khách hàng) */
test.describe.configure({ mode: 'serial' });

let stock: Awaited<ReturnType<typeof findProductInStock>>;
// Giỏ hàng lưu ở localStorage nên ba ca dùng chung một trang (một phiên trình duyệt)
let context: BrowserContext;
let page: Page;

test.describe('SC07 - Giỏ hàng và đặt hàng @SC07', () => {
  test.beforeAll(async ({ browser }) => {
    // Cần ≥ 2 biến thể AVAILABLE cùng size để đặt số lượng 2 (TC34)
    stock = await findProductInStock(2);
    context = await browser.newContext({ storageState: STORAGE.customer });
    page = await context.newPage();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('TC32 - Thêm sản phẩm vào giỏ hàng', async () => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('cartItems'));
    await page.goto(`/products/${stock.product.id}`);
    await page.getByRole('button', { name: 'Mua Đứt' }).click();
    await page.getByRole('button', { name: stock.size, exact: true }).click();
    await page.locator('#add-to-cart-btn').click();

    const cart = new CartPage(page);
    await expect(cart.badge()).toHaveText('1');
    await cart.goto();
    await expect(page.getByText(stock.product.name).first()).toBeVisible();
    await expect(cart.quantity).toHaveText('1');
    expect(digits(await cart.subtotal.innerText())).toBe(String(stock.price));
    actual(`Sản phẩm "${stock.product.name}" size ${stock.size}; biểu tượng giỏ = 1; tạm tính "${(await cart.subtotal.innerText()).trim()}" = P`);
  });

  test('TC33 - Cập nhật số lượng trong giỏ hàng', async () => {
    const cart = new CartPage(page);
    await cart.goto();
    await expect(cart.quantity).toHaveText('1');
    await cart.increase.click();

    await expect(cart.quantity).toHaveText('2');
    expect(digits(await cart.subtotal.innerText())).toBe(String(stock.price * 2));
    expect(digits(await cart.total.innerText())).toBe(String(stock.price * 2));
    await expect(cart.badge()).toHaveText('2');
    actual(`Số lượng 2; tạm tính "${(await cart.subtotal.innerText()).trim()}", tổng "${(await cart.total.innerText()).trim()}" = 2 × ${stock.price}; biểu tượng giỏ = 2`);
  });

  test('TC34 - Đặt hàng thành công (không qua cổng thanh toán)', async () => {
    await page.goto('/checkout');
    await page.getByPlaceholder('Địa chỉ email *').fill(ACCOUNTS.customer.email);
    await page.getByPlaceholder('Họ *').fill('Nguyễn Thị');
    await page.getByPlaceholder('Tên *').fill('Lan');
    await page.getByPlaceholder('Địa chỉ *').fill('12 Chùa Bộc, Đống Đa');
    await page.getByPlaceholder('Thành phố / Tỉnh *').fill('Hà Nội');
    await page.getByPlaceholder('Số điện thoại *').fill('0901234567');
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/orders') && r.request().method() === 'POST'),
      page.getByRole('button', { name: /Tiếp Theo/ }).click(),
    ]);

    expect(res.status()).toBe(201);
    const order = (await res.json()).data;
    expect(order.id).toBeTruthy();
    const c = await api(await tokenOf('customer'));
    const mine = (await json(await c.get('/api/orders/me?size=5'))).data.content as any[];
    const saved = mine.find((o) => o.id === order.id);
    expect(saved, 'Đơn mới phải có trong /api/orders/me').toBeTruthy();
    expect(saved.status).toBe('PENDING');
    expect(Number(saved.totalAmount)).toBe(stock.price * 2);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cartItems') || '[]').length)).toBe(0);
    await page.goto('/orders');
    await expect(page.getByText(`Đơn hàng #${order.id}`)).toBeVisible();
    actual(`POST /api/orders → HTTP ${res.status()}; đơn #${order.id} ${saved.status}, totalAmount=${Number(saved.totalAmount)}; giỏ rỗng; /orders hiện đơn`);
    // Dọn dẹp: huỷ đơn để trả lại biến thể
    await c.put(`/api/orders/${order.id}/cancel`);
  });
});
