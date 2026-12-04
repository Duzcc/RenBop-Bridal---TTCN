import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { actual } from '../../fixtures/actual';
import { authHeaders, paceAuthCalls } from '../../fixtures/api';
import { ACCOUNTS } from '../../fixtures/env';

/**
 * SC02 – Tài khoản quản trị của bản dựng mới (BR22, phát hiện từ BUG-03).
 * README hứa hẹn tài khoản admin@renbop.com / Admin2026! có sẵn sau khi hệ thống chạy lên.
 * global-setup ghi lại trạng thái tài khoản do backend tự tạo vào results/seed-check.json TRƯỚC khi
 * chỉnh sửa dữ liệu; ca này đối chiếu trạng thái đó. Có ý nghĩa đầy đủ khi chạy trên CSDL tạo mới.
 */
test.describe('SC02 - Tài khoản quản trị của bản dựng mới @SC02', () => {
  test('TC79 - Bản dựng mới có sẵn tài khoản quản trị đã xác thực theo README', async ({ request }) => {
    const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'results', 'seed-check.json'), 'utf8'));
    const row = (email: string) => seed.rows.find((r: any) => r.email === email);
    const admin = row(ACCOUNTS.admin.email), staff = row(ACCOUNTS.staff.email), cust = row(ACCOUNTS.customer.email);
    actual(`Trước global-setup: admin ${admin ? `có, role=${admin.role}, is_verified=${admin.is_verified}` : 'KHÔNG có'}; `
      + `staff is_verified=${staff?.is_verified}; customer1 is_verified=${cust?.is_verified}`);
    expect(admin, 'Bản dựng mới phải tự tạo admin@renbop.com').toBeTruthy();
    expect(admin.role).toBe('ADMIN');
    expect(admin.is_verified, 'Tài khoản quản trị do hệ thống tạo phải ở trạng thái đã xác thực').toBe(true);
    expect(staff?.is_verified).toBe(true);
    expect(cust?.is_verified).toBe(true);
    // Đăng nhập bằng thông tin ghi trong README → sang bước OTP (BR06), không bị chặn ở bước xác thực email
    await paceAuthCalls();
    const r = await request.post('/api/auth/login', { data: ACCOUNTS.admin, headers: await authHeaders() });
    const body = await r.json();
    expect(r.status()).toBe(200);
    expect(body.data?.requires2Fa).toBe(true);
    expect(body.data?.accessToken).toBeFalsy();
  });
});
