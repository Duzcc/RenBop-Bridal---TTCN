import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import { ENV, ACCOUNTS, STORAGE } from './env';
import { authHeaders, json } from './api';
import { getOtp } from './db';

/**
 * Đăng nhập một lần cho mỗi vai trò dùng ở giao diện, lưu phiên (cookie refreshToken) vào .auth/*.json.
 * Đăng nhập qua API của chính ngữ cảnh trình duyệt (page.request) nên cookie được lưu vào phiên;
 * khi tải trang, ứng dụng gọi /api/auth/refresh để khôi phục đăng nhập.
 */
const headers = authHeaders;

setup('Chuẩn bị phiên đăng nhập CUSTOMER', async ({ page }) => {
  fs.mkdirSync('.auth', { recursive: true });
  const res = await page.request.post(`${ENV.apiUrl}/api/auth/login`, {
    data: ACCOUNTS.customer, headers: await headers(),
  });
  expect(res.status()).toBe(200);
  await page.goto('/');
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
  await page.goto('/admin');
  await expect(page.locator('#btn-export-pdf')).toBeVisible({ timeout: 20_000 });
  await page.context().storageState({ path: STORAGE.admin });
});

setup('Chuẩn bị phiên đăng nhập STAFF', async ({ page }) => {
  const res = await page.request.post(`${ENV.apiUrl}/api/auth/login`, {
    data: ACCOUNTS.staff, headers: await headers(),
  });
  expect(res.status()).toBe(200);
  await page.context().storageState({ path: STORAGE.staff });
});
