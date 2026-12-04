import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { RegisterPage } from '../../pages/RegisterPage';
import { paceAuthCalls } from '../../fixtures/api';
import { findUser } from '../../fixtures/db';

/**
 * SC01 – Giao diện và API áp cùng một quy tắc mật khẩu (BR02, BR20; phát hiện từ BUG-05).
 * BR02: ≥ 8 ký tự, có ít nhất một chữ cái và một chữ số, ký tự đặc biệt chỉ gồm @$!%*#?&.
 * Phân vùng: (1) hợp lệ theo BR02 nhưng không có chữ hoa/ký tự đặc biệt; (2) "trông mạnh" nhưng chứa ký tự ngoài tập cho phép.
 */
test.describe('SC01 - Quy tắc mật khẩu thống nhất @SC01', () => {
  test('TC80 - Giao diện chấp nhận và từ chối mật khẩu đúng theo quy tắc của API', async ({ page }) => {
    const reg = new RegisterPage(page);
    // (1) "camdao2026": hợp lệ theo BR02 → giao diện phải gửi đăng ký, API tạo tài khoản, sang bước nhập mã
    const email1 = `matkhau.hople+${Date.now()}@rbridal.test`;
    await reg.goto();
    await reg.fill({ name: 'Cẩm Đào', email: email1, password: 'camdao2026', confirm: 'camdao2026' });
    await paceAuthCalls();
    const sent1 = page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.request().method() === 'POST', { timeout: 8000 }).catch(() => null);
    await reg.submit.click();
    const res1 = await sent1;
    const otp1 = res1 ? await reg.otp.waitFor({ timeout: 5000 }).then(() => true).catch(() => false) : false;
    const u1 = res1 ? await findUser(email1) : null;
    // (2) "Bridal^2026": ký tự ^ không thuộc tập cho phép → giao diện phải chặn ngay, không gửi yêu cầu
    const email2 = `matkhau.kytu+${Date.now()}@rbridal.test`;
    await reg.goto();
    await reg.fill({ name: 'Cẩm Đào', email: email2, password: 'Bridal^2026', confirm: 'Bridal^2026' });
    let sent2 = 0;
    page.on('request', (rq) => { if (rq.url().includes('/api/auth/register') && rq.method() === 'POST') sent2++; });
    await reg.submit.click();
    await page.waitForTimeout(1500);
    const msg2 = await page.locator('p.text-red-500, p.text-red-600').allInnerTexts();
    actual(`(1) camdao2026: ${res1 ? `gửi đăng ký → HTTP ${res1.status()},  ô nhập mã: ${otp1 ? 'hiện' : 'không hiện'}, users có bản ghi: ${u1 ? 'có' : 'không'}` : 'giao diện KHÔNG gửi yêu cầu'}; `
      + `(2) Bridal^2026: số yêu cầu đăng ký gửi đi = ${sent2}; thông báo: "${msg2.join(' | ')}"`);
    expect(res1, '(1) Giao diện phải gửi yêu cầu đăng ký cho mật khẩu hợp lệ theo BR02').not.toBeNull();
    expect(res1!.status()).toBe(201);
    expect(otp1, '(1) Chuyển sang bước nhập mã xác thực').toBe(true);
    expect(u1, '(1) Tài khoản được tạo').toBeTruthy();
    expect(sent2, '(2) Không được gửi yêu cầu đăng ký với mật khẩu sai quy tắc').toBe(0);
    expect(msg2.join(' '), '(2) Thông báo nêu đúng quy tắc mật khẩu').toMatch(/Mật khẩu/);
  });
});
