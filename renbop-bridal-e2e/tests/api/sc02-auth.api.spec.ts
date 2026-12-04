import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { authHeaders, paceAuthCalls } from '../../fixtures/api';
import { ACCOUNTS, ENV } from '../../fixtures/env';
import { clearLoginKeys, exists, ttl } from '../../fixtures/redis';
import { getOtp, query } from '../../fixtures/db';

/** SC02 – Đăng nhập: khoá tài khoản (BR05) và giới hạn tần suất (BR08) ở tầng API */
const INVALID = 'Email hoặc mật khẩu không đúng';
const LOCKED = 'Tài khoản đã bị khóa do nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 15 phút';
const headers = authHeaders;

test.describe('SC02 - Đăng nhập (API) @SC02', () => {
  test('TC10 - Khoá tài khoản sau 5 lần sai mật khẩu liên tiếp', async ({ request }) => {
    const email = ACCOUNTS.lockTest.email;
    await clearLoginKeys(email);
    try {
      for (let i = 1; i <= 5; i++) {
        const r = await request.post('/api/auth/login', { data: { email, password: `SaiMatKhau${i}` }, headers: await headers() });
        expect(r.status(), `Lần sai thứ ${i}`).toBe(401);
        expect((await r.json()).message).toBe(INVALID);
      }
      const r6 = await request.post('/api/auth/login', { data: { email, password: ACCOUNTS.lockTest.password }, headers: await headers() });
      expect(r6.status(), 'Lần 6 (mật khẩu đúng) phải bị chặn').toBe(403);
      expect((await r6.json()).message).toBe(LOCKED);
      const t = await ttl(`login_locked:${email}`);
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThanOrEqual(900);
      actual(`Lần 1–5: 401; lần 6 (mật khẩu đúng): HTTP ${r6.status()} ACCOUNT_LOCKED; TTL khoá ${t} giây`);
    } finally {
      await clearLoginKeys(email);
    }
  });

  test('TC11 - Biên dưới ngưỡng khoá: 4 lần sai rồi đăng nhập đúng', async ({ request }) => {
    const email = ACCOUNTS.belowLock.email;
    await clearLoginKeys(email);
    for (let i = 1; i <= 4; i++) {
      const r = await request.post('/api/auth/login', { data: { email, password: `SaiMatKhau${i}` }, headers: await headers() });
      expect(r.status()).toBe(401);
    }
    const r5 = await request.post('/api/auth/login', { data: { email, password: ACCOUNTS.belowLock.password }, headers: await headers() });
    expect(r5.status()).toBe(200);
    expect((await r5.json()).data.accessToken).toBeTruthy();
    expect(await exists(`login_attempts:${email}`)).toBe(false);
    expect(await exists(`login_locked:${email}`)).toBe(false);
    actual(`4 lần 401, lần 5 HTTP ${r5.status()} có accessToken; khoá Redis đã xoá`);
  });

  test('TC14 - Giới hạn tần suất gọi API đăng nhập @rate-limit', async ({ request }) => {
    // Một "máy khách" cố định trong lần chạy này. Khi backend không tin X-Forwarded-For (NO_XFF=1),
    // mọi yêu cầu cùng một IP nên phải chờ hạn mức 5 lần/phút đầy lại trước khi đo.
    const client: Record<string, string> = ENV.noXff ? {} : { 'X-Forwarded-For': `203.0.113.${Math.floor(Math.random() * 250) + 1}` };
    const statuses: number[] = [];
    for (let i = 1; i <= 6; i++) {
      if (ENV.noXff) await paceAuthCalls(i === 1 ? 1 : 6);
      const r = await request.post('/api/auth/login', { data: { email: 'ratelimit@rbridal.test', password: 'x' }, headers: client });
      statuses.push(r.status());
    }
    await clearLoginKeys('ratelimit@rbridal.test');
    actual(`Dãy mã trạng thái: ${statuses.join(', ')}`);
    expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(statuses[5]).toBe(429);
  });

  test('TC40 - Không vượt qua được giới hạn tần suất bằng header X-Forwarded-For giả mạo @rate-limit', async ({ request }) => {
    // Cùng một máy khách thật (cùng kết nối) nhưng mỗi yêu cầu khai một X-Forwarded-For khác nhau
    const statuses: number[] = [];
    for (let i = 1; i <= 6; i++) {
      if (ENV.noXff) await paceAuthCalls(6); // ghi nhận để các test sau chờ hạn mức đầy lại
      const r = await request.post('/api/auth/login', {
        data: { email: 'spoof@rbridal.test', password: 'x' },
        headers: { 'X-Forwarded-For': `198.51.100.${i}` },
      });
      statuses.push(r.status());
    }
    await clearLoginKeys('spoof@rbridal.test');
    actual(`Dãy mã trạng thái (đổi X-Forwarded-For mỗi lần): ${statuses.join(', ')}`);
    expect(statuses[5], `Dãy mã trạng thái: ${statuses.join(', ')}`).toBe(429);
  });

  // ── Bổ sung ở bản cải tiến v2 ───────────────────────────────────────────
  test('TC42 - OTP đúng nhưng đã hết hạn (quá 5 phút)', async ({ request }) => {
    await paceAuthCalls();
    const login = await request.post('/api/auth/login', { data: ACCOUNTS.admin, headers: await authHeaders() });
    const tempToken = (await login.json()).data.tempToken;
    const otp = await getOtp(ACCOUNTS.admin.email);
    // Giả lập đã quá 5 phút: đặt thời điểm hết hạn của OTP về 1 phút trước
    await query(`UPDATE users SET two_factor_expiry = NOW() - INTERVAL '1 minute' WHERE email = $1`, [ACCOUNTS.admin.email]);
    const v = await request.post('/api/auth/2fa/verify', { data: { tempToken, code: otp } });
    const body = await v.json();
    actual(`OTP đúng (${otp.length} chữ số) nhưng hết hạn → HTTP ${v.status()} "${body.message}"; accessToken: ${body.data?.accessToken ? 'có' : 'không'}`);
    expect(v.status()).toBe(401);
    expect(body.message).toBe('Mã xác thực đã hết hạn, vui lòng đăng nhập lại'); // v5: BR21
    expect(body.data?.accessToken).toBeFalsy();
  });
});
