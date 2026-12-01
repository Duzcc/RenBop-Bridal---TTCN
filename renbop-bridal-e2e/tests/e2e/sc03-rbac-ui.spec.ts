import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE, ENV } from '../../fixtures/env';
import { tokenOf, api, json } from '../../fixtures/api';

/** SC03 – Phân quyền truy cập theo vai trò (giao diện) */
test.describe('SC03 - Phân quyền giao diện @SC03', () => {
  test('TC16 - Khách chưa đăng nhập truy cập trang cần đăng nhập', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login\?redirect=%2Fprofile/);
    await page.goto('/orders');
    await expect(page).toHaveURL(/\/login\?redirect=%2Forders/);
    actual('/profile → /login?redirect=%2Fprofile; /orders → /login?redirect=%2Forders');
  });

  test.describe('Khách hàng đã đăng nhập', () => {
    test.use({ storageState: STORAGE.customer });

    test('TC17 - Khách hàng truy cập chức năng quản trị', async ({ page }) => {
      await page.goto('/admin/dashboard');
      await expect(page).toHaveURL(`${ENV.baseUrl}/`);
      await expect(page.locator('#btn-export-pdf')).toHaveCount(0);

      const c = await api(await tokenOf('customer'));
      const res = await c.get('/api/admin/users');
      expect(res.status()).toBe(403);
      expect((await json(res)).message).toBe('Bạn không có quyền thực hiện thao tác này');
      actual(`/admin/dashboard chuyển về "/", không có nút Xuất Báo Cáo; GET /api/admin/users → HTTP ${res.status()}`);
    });
  });
});
