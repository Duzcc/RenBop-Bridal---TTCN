import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { authHeaders } from '../../fixtures/api';
import { ENV } from '../../fixtures/env';
import { countUsers, findUser } from '../../fixtures/db';

/** SC01 – Đăng ký: kiểm tra quy tắc mật khẩu BR02 ở tầng API */
const MSG = 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ cái và số';
const headers = authHeaders;

test.describe('SC01 - Đăng ký (API) @SC01', () => {
  test('TC03 - Giá trị biên độ dài mật khẩu (7 và 8 ký tự)', async ({ request }) => {
    const e7 = `bien7.${Date.now()}@rbridal.test`;
    const e8 = `bien8.${Date.now()}@rbridal.test`;

    const r7 = await request.post('/api/auth/register', { data: { name: 'Biên Mật Khẩu', email: e7, password: 'Bridal1' }, headers: await headers() });
    expect(r7.status()).toBe(400);
    expect((await r7.json()).message).toContain(MSG);
    expect(await countUsers(e7)).toBe(0);

    const r8 = await request.post('/api/auth/register', { data: { name: 'Biên Mật Khẩu', email: e8, password: 'Bridal12' }, headers: await headers() });
    expect(r8.status()).toBeGreaterThanOrEqual(200);
    expect(r8.status()).toBeLessThan(300);
    expect(await countUsers(e8)).toBe(1);
    actual(`7 ký tự "Bridal1" → HTTP ${r7.status()}; 8 ký tự "Bridal12" → HTTP ${r8.status()}, đã có bản ghi`);
  });

  test('TC04 - Mật khẩu không chứa chữ số', async ({ request }) => {
    const email = `nodigit.${Date.now()}@rbridal.test`;
    const res = await request.post('/api/auth/register', { data: { name: 'Nguyễn Thị Lan', email, password: 'Bridalabc' }, headers: await headers() });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toContain(MSG);
    expect(await countUsers(email)).toBe(0);
    actual(`"Bridalabc" → HTTP ${res.status()}; không có bản ghi`);
  });

  // ── Bổ sung ở bản cải tiến v2 ───────────────────────────────────────────
  test('TC43 - Biên hợp lệ của họ tên (đúng 2 ký tự)', async ({ request }) => {
    const email = `ten2kytu.${Date.now()}@rbridal.test`;
    const res = await request.post('/api/auth/register', { data: { name: 'An', email, password: 'Bridal@2026' }, headers: await headers() });
    const user = await findUser(email);
    actual(`Họ tên "An" → HTTP ${res.status()}; bản ghi full_name = ${user ? '"' + user.full_name + '"' : 'không có'}`);
    expect(res.status()).toBe(201);
    expect(user?.full_name).toBe('An');
  });

  test('TC44 - Đăng ký với email đã tồn tại nhưng khác chữ hoa/thường', async ({ request }) => {
    const before = await countUsers('admin@renbop.com');
    const res = await request.post('/api/auth/register', { data: { name: 'Hoa Thường', email: 'ADMIN@Renbop.com', password: 'Bridal@2026' }, headers: await headers() });
    const body = await res.json();
    const after = await countUsers('admin@renbop.com');
    actual(`"ADMIN@Renbop.com" → HTTP ${res.status()}, thông điệp "${body.message}"; số bản ghi admin@renbop.com: ${before} → ${after}`);
    expect(after).toBe(before);
    expect(res.status()).toBe(409);
    expect(body.message).toBe('Email này đã được đăng ký');
  });
});
