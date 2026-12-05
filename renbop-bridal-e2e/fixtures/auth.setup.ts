import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import { ENV, ACCOUNTS, STORAGE } from './env';
import { authHeaders, json } from './api';
import { getOtp } from './db';

/**
 * Đăng nhập một lần cho mỗi vai trò dùng ở giao diện, lưu phiên (cookie refreshToken) vào .auth/*.json.
 * Đăng nhập qua API của chính ngữ cảnh trình duyệt (page.request) nên cookie được lưu vào phiên;
 * khi tải trang, ứng dụng gọi /api/auth/refresh để khôi phục đăng nhập.
 *
 * Từ bản sửa ngày 04/12 (commit ca6a49c), frontend chỉ khôi phục phiên khi localStorage có khoá
 * rb_current_user – mọi đường đăng nhập trên giao diện đều ghi khoá này. Đăng nhập qua API không đi qua
 * giao diện nên kịch bản phải tự ghi khoá đó, giống trạng thái sau khi người dùng đăng nhập thật (KB-06).
 */
const headers = authHeaders;
const CURRENT_USER_KEY = 'rb_current_user';

async function markLoggedIn(page: import('@playwright/test').Page, user: unknown) {
  await page.goto('/');
  await page.evaluate(([k, u]) => localStorage.setItem(k as string, u as string), [CURRENT_USER_KEY, JSON.stringify(user)]);
}

setup('Chuẩn bị phiên đăng nhập CUSTOMER', async ({ page }) => {
  fs.mkdirSync('.auth', { recursive: true });
  const res = await page.request.post(`${ENV.apiUrl}/api/auth/login`, {
    data: ACCOUNTS.customer, headers: await headers(),
  });
  expect(res.status()).toBe(200);
  await markLoggedIn(page, (await json(res)).data.user);
  await page.evaluate(() => localStorage.removeItem('cartItems'));
  await page.context().storageState({ path: STORAGE.customer });
});

setup('Chuẩn bị phiên đăng nhập ADMIN (có OTP)', async ({ page }) => {
  const res = await page.request.post(`${ENV.apiUrl}/api/auth/login`, {
    data: ACCOUNTS.admin, headers: await headers(),
  });
  const body = await json(res);
  expect(res.status()).toBe(200);
  expect(body.data.requires2Fa).toBe(true);
  const otp = await getOtp(ACCOUNTS.admin.email);
  const v = await page.request.post(`${ENV.apiUrl}/api/auth/2fa/verify`, {
    data: { tempToken: body.data.tempToken, code: otp },
  });
  expect(v.status()).toBe(200);
  await markLoggedIn(page, (await json(v)).data.user);
  await page.goto('/admin');
  await expect(page.locator('#btn-export-pdf')).toBeVisible({ timeout: 20_000 });
  await page.context().storageState({ path: STORAGE.admin });
});

setup('Chuẩn bị phiên đăng nhập STAFF', async ({ page }) => {
  const res = await page.request.post(`${ENV.apiUrl}/api/auth/login`, {
    data: ACCOUNTS.staff, headers: await headers(),
  });
  expect(res.status()).toBe(200);
  await markLoggedIn(page, (await json(res)).data.user);
  await page.context().storageState({ path: STORAGE.staff });
});
