import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { RegisterPage } from '../../pages/RegisterPage';
import { paceAuthCalls } from '../../fixtures/api';
import { findUser, countUsers } from '../../fixtures/db';

/** SC01 – Đăng ký tài khoản khách hàng (giao diện) */
test.describe('SC01 - Đăng ký tài khoản @SC01', () => {
  test('TC01 - Đăng ký thành công với dữ liệu hợp lệ', async ({ page }) => {
    const email = `lan.at+${Date.now()}@rbridal.test`;
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.fill({ name: 'Nguyễn Thị Lan', email, password: 'Bridal@2026', confirm: 'Bridal@2026' });
    await paceAuthCalls();
    const res = await reg.submitAndWait();

    // Kết quả mong đợi 1: API trả 2xx
    expect(res.status(), 'POST /api/auth/register phải trả 2xx').toBeGreaterThanOrEqual(200);
    expect(res.status()).toBeLessThan(300);
    // Kết quả mong đợi 2: chuyển sang bước nhập mã xác thực 6 chữ số
    await expect(reg.otp).toBeVisible();
    await expect(reg.otp).toHaveAttribute('placeholder', '000000');
    // Kết quả mong đợi 3, 4: dữ liệu lưu đúng trong CSDL
    expect(await countUsers(email)).toBe(1);
    const user = await findUser(email);
    expect(user?.email).toBe(email.toLowerCase());
    expect(user?.role).toBe('CUSTOMER');
    expect(user?.is_verified).toBe(false);
    expect(user?.password.startsWith('$2'), 'Mật khẩu phải được băm BCrypt').toBe(true);
    expect(user?.password).not.toBe('Bridal@2026');
    actual(`POST /api/auth/register → HTTP ${res.status()}; hiện ô OTP (placeholder "000000")`);
    actual(`users: id=${user?.id}, role=${user?.role}, is_verified=${user?.is_verified}, mật khẩu băm "${user?.password.slice(0, 7)}…"`);
  });

  test('TC02 - Đăng ký với email đã tồn tại', async ({ page }) => {
    const email = 'admin@renbop.com';
    expect(await countUsers(email)).toBe(1);
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.fill({ name: 'Kiểm Thử Trùng', email, password: 'Bridal@2026', confirm: 'Bridal@2026' });
    await paceAuthCalls();
    const res = await reg.submitAndWait();

    expect(res.status()).toBe(409);
    expect((await res.json()).message).toBe('Email này đã được đăng ký');
    await expect(page.getByText('Email này đã được đăng ký')).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
    expect(await countUsers(email)).toBe(1);
    actual(`HTTP ${res.status()}; thông báo "Email này đã được đăng ký"; số bản ghi admin@renbop.com vẫn là 1`);
  });

  test('TC05 - Họ tên dưới độ dài tối thiểu và xác nhận mật khẩu không khớp', async ({ page }) => {
    const calls: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/api/auth/register')) calls.push(r.url()); });
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.fill({ name: 'A', email: 'lan.nguyen@rbridal.test', password: 'Bridal@2026', confirm: 'Bridal@2027' });
    await reg.submit.click();

    await expect(page.getByText('Họ tên phải có ít nhất 2 ký tự')).toBeVisible();
    await expect(page.getByText('Mật khẩu không khớp')).toBeVisible();
    await page.waitForTimeout(1000);
    expect(calls, 'Không được gửi request đăng ký').toHaveLength(0);
    await expect(page).toHaveURL(/\/register$/);
    actual(`Hiện "Họ tên phải có ít nhất 2 ký tự" và "Mật khẩu không khớp"; số request tới /api/auth/register = ${calls.length}`);
  });

  test('TC06 - Email sai định dạng', async ({ page }) => {
    const calls: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/api/auth/register')) calls.push(r.url()); });
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.fill({ name: 'Nguyễn Thị Lan', email: 'lan.nguyen@', password: 'Bridal@2026', confirm: 'Bridal@2026' });
    await reg.submit.click();

    await expect(page.getByText('Email không hợp lệ')).toBeVisible();
    await page.waitForTimeout(1000);
    expect(calls).toHaveLength(0);
    actual(`Hiện "Email không hợp lệ"; số request tới /api/auth/register = ${calls.length}`);
  });
});
