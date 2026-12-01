import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE, ACCOUNTS } from '../../fixtures/env';
import { api, json, tokenOf, createOrder } from '../../fixtures/api';

/** SC08 – Cập nhật trạng thái đơn hàng (quản trị viên → khách hàng) */
test.describe('SC08 - Cập nhật trạng thái đơn @SC08', () => {
  test.use({ storageState: STORAGE.admin });

  test('TC36 - Quản trị viên cập nhật trạng thái đơn hàng', async ({ page, browser }) => {
    const order = await createOrder(await tokenOf('customer'), { price: 5000000, orderType: 'PURCHASE' });
    expect(order.status).toBe('PENDING');

    await page.goto('/admin/orders');
    await page.getByPlaceholder('Tìm mã đơn, khách hàng...').fill(ACCOUNTS.customer.email);
    const row = page.locator('tr').filter({ hasText: `#${order.id}` });
    await expect(row).toHaveCount(1, { timeout: 15_000 });
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.url().includes(`/api/admin/orders/${order.id}/status`)),
      row.locator('select').selectOption('IN_PROGRESS'),
    ]);

    expect(res.status()).toBe(200);
    await expect(page.getByText(`✅ Cập nhật đơn #${order.id} → Đang xử lý`)).toBeVisible();
    const admin = await api(await tokenOf('admin'));
    expect((await json(await admin.get(`/api/admin/orders/${order.id}`))).data.status).toBe('IN_PROGRESS');

    // Phía khách hàng
    const ctx = await browser.newContext({ storageState: STORAGE.customer });
    const cp = await ctx.newPage();
    await cp.goto('/orders');
    const card = cp.locator('div').filter({ hasText: `Đơn hàng #${order.id}` }).filter({ hasText: 'Đang thực hiện' });
    await expect(card.first()).toBeVisible();
    actual(`PUT status → HTTP ${res.status()}; đơn #${order.id} IN_PROGRESS; khách thấy "Đang thực hiện"`);
    await ctx.close();
  });
});
