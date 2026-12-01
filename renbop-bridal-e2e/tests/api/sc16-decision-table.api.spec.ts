import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { ACCOUNTS } from '../../fixtures/env';
import { api, json, authHeaders } from '../../fixtures/api';
import { query, findUser } from '../../fixtures/db';

/**
 * SC16 – Bảng quyết định đăng nhập (BR04–BR06, BR03). Điều kiện: C1 tài khoản đang bị khoá tạm; C2 email tồn tại;
 * C3 mật khẩu đúng; C4 đã xác thực email; C5 là ADMIN hoặc đã bật 2FA. Các quy tắc R1, R3, R5, R7 đã được TC10, TC08, TC07, TC12
 * bao phủ; bộ này bổ sung R2, R4, R6 và trường hợp email khác chữ hoa/thường.
 */
const login = async (email: string, password: string) => {
  const res = await (await api()).post('/api/auth/login', { data: { email, password }, headers: await authHeaders() });
  return { res, body: await json(res) };
};

test.describe('SC16 - Bảng quyết định đăng nhập @SC16', () => {
  test('TC69 - R2: email không tồn tại', async () => {
    const ghost = await login(`khongton.tai.${Date.now()}@rbridal.vn`, '123456');
    const wrongPwd = await login(ACCOUNTS.belowLock.email, 'SaiMatKhau9');
    actual(`Email không tồn tại → HTTP ${ghost.res.status()} "${ghost.body?.message}"; email đúng + sai mật khẩu → HTTP ${wrongPwd.res.status()} "${wrongPwd.body?.message}"`);
    expect(ghost.res.status()).toBe(401);
    expect(ghost.body.data?.accessToken ?? null).toBeNull();
    expect(ghost.body.message, 'Thông báo phải giống trường hợp sai mật khẩu (không để lộ email nào tồn tại)').toBe(wrongPwd.body.message);
    await query(`SELECT 1`);
  });

  test('TC70 - R4: mật khẩu đúng nhưng chưa xác thực email', async () => {
    const email = 'customer5@rbridal.vn';
    await query('UPDATE users SET is_verified = FALSE, is_2fa_enabled = FALSE, two_factor_code = NULL WHERE email = $1', [email]);
    const { res, body } = await login(email, '123456');
    const u = await findUser(email);
    actual(`customer5 (is_verified=false) → HTTP ${res.status()}, requires2Fa=${body.data?.requires2Fa}, accessToken=${body.data?.accessToken ?? 'null'}; OTP xác thực trong CSDL: ${u?.two_factor_code ? 'có' : 'không'}`);
    expect(res.status()).toBe(200);
    expect(body.data.accessToken).toBeNull();
    expect(body.data.requires2Fa).toBe(true);
    expect(u?.two_factor_code).toMatch(/^\d{6}$/);
  });

  test('TC71 - R6: khách hàng đã bật xác thực hai lớp', async () => {
    const email = 'customer6@rbridal.vn';
    await query('UPDATE users SET is_verified = TRUE, is_2fa_enabled = TRUE, two_factor_code = NULL WHERE email = $1', [email]);
    try {
      const { res, body } = await login(email, '123456');
      const u = await findUser(email);
      actual(`customer6 (CUSTOMER, is_2fa_enabled=true) → HTTP ${res.status()}, requires2Fa=${body.data?.requires2Fa}, accessToken=${body.data?.accessToken ?? 'null'}, tempToken ${body.data?.tempToken ? 'có' : 'không'}; OTP: ${u?.two_factor_code ? 'có' : 'không'}`);
      expect(res.status()).toBe(200);
      expect(body.data.requires2Fa).toBe(true);
      expect(body.data.accessToken).toBeNull();
      expect(body.data.tempToken).toBeTruthy();
    } finally {
      await query('UPDATE users SET is_2fa_enabled = FALSE WHERE email = $1', [email]);
    }
  });

  test('TC72 - Email viết hoa khác chữ thường khi đăng nhập', async () => {
    const upper = ACCOUNTS.customer.email.toUpperCase();
    const { res, body } = await login(upper, ACCOUNTS.customer.password);
    actual(`Đăng nhập "${upper}" → HTTP ${res.status()}, accessToken ${body.data?.accessToken ? 'có' : 'không'}, user.email = ${body.data?.user?.email}`);
    expect(res.status()).toBe(200);
    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.user.email).toBe(ACCOUNTS.customer.email);
  });
});
