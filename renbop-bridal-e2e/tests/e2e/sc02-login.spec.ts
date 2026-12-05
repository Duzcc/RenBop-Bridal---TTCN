import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { LoginPage } from '../../pages/LoginPage';
import { ACCOUNTS, ENV } from '../../fixtures/env';
import { paceAuthCalls, authHeaders } from '../../fixtures/api';
import { getOtp } from '../../fixtures/db';
import { clearLoginKeys, getKey } from '../../fixtures/redis';
const OTP_WRONG = 'Mã xác thực không đúng';

/** SC02 – Đăng nhập, xác thực 2 lớp và đăng xuất (giao diện) */
test.describe('SC02 - Đăng nhập @SC02', () => {
  test.beforeEach(async () => {
    await clearLoginKeys(ACCOUNTS.customer.email);
    await clearLoginKeys(ACCOUNTS.admin.email);
  });
  test.afterAll(async () => {
    await clearLoginKeys(ACCOUNTS.customer.email);
  });

  test('TC07 - Khách hàng đăng nhập thành công', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.fill(ACCOUNTS.customer.email, ACCOUNTS.customer.password);
    await paceAuthCalls();
    const res = await login.submitAndWait();

    expect(res.status()).toBe(200);
    await expect(page).toHaveURL(`${ENV.baseUrl}/`);
    await expect(login.otp).toHaveCount(0);
    // Đối chiếu danh tính qua /api/auth/me bằng phiên vừa tạo
    const refresh = await page.request.post(`${ENV.apiUrl}/api/auth/refresh`);
    const token = (await refresh.json()).data.accessToken;
    const me = await page.request.get(`${ENV.apiUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
    expect(me.status()).toBe(200);
    const meBody = (await me.json()).data;
    expect(meBody.email).toBe(ACCOUNTS.customer.email);
    expect(meBody.role).toBe('CUSTOMER');
    actual(`POST /api/auth/login → HTTP ${res.status()}; URL ${page.url()}; /api/auth/me: ${meBody.email}, role ${meBody.role}`);
  });

  test('TC08 - Đăng nhập sai mật khẩu', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.fill(ACCOUNTS.customer.email, 'SaiMatKhau1');
    await paceAuthCalls();
    const res = await login.submitAndWait();

    expect(res.status()).toBe(401);
    expect((await res.json()).message).toBe('Email hoặc mật khẩu không đúng');
    await expect(page.getByText('Email hoặc mật khẩu không đúng')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    expect(await getKey(`login_attempts:${ACCOUNTS.customer.email}`)).toBe('1');
    actual(`HTTP ${res.status()} "Email hoặc mật khẩu không đúng"; vẫn ở /login; Redis login_attempts = 1`);
  });

  test('TC09 - Bỏ trống email và mật khẩu', async ({ page }) => {
    const calls: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/api/auth/login')) calls.push(r.url()); });
    const login = new LoginPage(page);
    await login.goto();
    await login.submit.click();

    await expect(page.getByText('Vui lòng nhập email')).toBeVisible();
    await expect(page.getByText('Vui lòng nhập mật khẩu')).toBeVisible();
    await page.waitForTimeout(1000);
    expect(calls).toHaveLength(0);
    actual(`Hiện "Vui lòng nhập email", "Vui lòng nhập mật khẩu"; số request tới /api/auth/login = ${calls.length}`);
  });

  test('TC12 - Quản trị viên đăng nhập với OTP đúng', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.fill(ACCOUNTS.admin.email, ACCOUNTS.admin.password);
    await paceAuthCalls();
    const res = await login.submitAndWait();
    expect(res.status()).toBe(200);

    // Bắt buộc qua bước OTP, chưa vào trang quản trị
    await expect(login.otp).toBeVisible();
    await expect(page).toHaveURL(/\/login/);

    const otp = await getOtp(ACCOUNTS.admin.email);
    expect(otp).toMatch(/^\d{6}$/);
    const verify = await login.submitOtp(otp);
    expect(verify.status()).toBe(200);
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator('#btn-export-pdf')).toBeVisible();
    actual(`Bước 1: HTTP ${res.status()}, hiện ô OTP; OTP trong CSDL ${otp.length} chữ số; bước 2: HTTP ${verify.status()}, URL ${new URL(page.url()).pathname}`);
  });

  test('TC13 - Nhập OTP sai', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.fill(ACCOUNTS.admin.email, ACCOUNTS.admin.password);
    await paceAuthCalls();
    await login.submitAndWait();
    await expect(login.otp).toBeVisible();

    const real = await getOtp(ACCOUNTS.admin.email);
    const wrong = real === '000000' ? '111111' : '000000';
    const verify = await login.submitOtp(wrong);

    const vbody = await verify.json().catch(() => ({}));
    // v5 (BR21, BUG-06): thông điệp phải nói đúng lỗi OTP, không phải lỗi mật khẩu
    expect(verify.status()).toBe(401);
    expect(vbody.message).toBe(OTP_WRONG);
    await expect(page.getByText(OTP_WRONG)).toBeVisible();
    await expect(login.otp).toBeVisible();
    await expect(page).not.toHaveURL(/\/admin/);
    // Không có phiên: /auth/refresh không có cookie hợp lệ
    const refresh = await page.request.post(`${ENV.apiUrl}/api/auth/refresh`);
    expect(refresh.status()).toBe(401);
    actual(`OTP sai → HTTP ${verify.status()} "${vbody.message}"; giao diện hiển thị thông điệp này, vẫn ở màn OTP; /api/auth/refresh → HTTP ${refresh.status()} (không có phiên)`);
  });

  test('TC15 - Đăng xuất', async ({ page }) => {
    // Đăng nhập bằng phiên riêng (không dùng phiên chung vì đăng xuất sẽ vô hiệu hoá refresh token)
    const headers = await authHeaders();
    const r = await page.request.post(`${ENV.apiUrl}/api/auth/login`, { data: ACCOUNTS.customer, headers });
    expect(r.status()).toBe(200);
    // KB-06: frontend chỉ khôi phục phiên khi có rb_current_user (giao diện ghi khoá này lúc đăng nhập)
    const user = (await r.json()).data.user;
    await page.goto('/');
    await page.evaluate((u) => localStorage.setItem('rb_current_user', u), JSON.stringify(user));
    await page.reload();
    await page.getByRole('button', { name: 'Tài khoản' }).first().click();
    const [out] = await Promise.all([
      page.waitForResponse((x) => x.url().includes('/api/auth/logout')),
      page.getByText('Đăng xuất', { exact: true }).click(),
    ]);

    expect(out.ok()).toBe(true);
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login/);
    actual(`POST /api/auth/logout → HTTP ${out.status()}; vào /profile bị chuyển tới ${new URL(page.url()).pathname}`);
  });
});
