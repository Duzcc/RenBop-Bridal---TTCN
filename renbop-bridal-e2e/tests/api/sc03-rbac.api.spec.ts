import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf, loginToken, authHeaders, createOrder } from '../../fixtures/api';
import { ACCOUNTS } from '../../fixtures/env';
import { findUser, setVerified } from '../../fixtures/db';

/** SC03 – Phân quyền ở tầng API */
test.describe('SC03 - Phân quyền (API) @SC03', () => {
  test('TC18 - Nhân viên chỉ dùng được API thuộc quyền STAFF', async () => {
    const pub = await api();
    const productId = (await json(await pub.get('/api/products?size=1'))).data.content[0].id;
    const staff = await api(await tokenOf('staff'));

    const returns = await staff.get('/api/returns');
    expect(returns.status()).toBe(200);
    expect((await json(returns)).success).toBe(true);
    expect((await staff.delete(`/api/products/${productId}`)).status()).toBe(403);
    expect((await staff.get('/api/admin/users')).status()).toBe(403);
    expect((await pub.get(`/api/products/${productId}`)).status()).toBe(200);
    actual(`STAFF: GET /api/returns 200; DELETE /api/products/${productId} 403; GET /api/admin/users 403; sản phẩm vẫn còn`);
  });

  test('TC19 - Quản trị viên thay đổi vai trò người dùng', async () => {
    const email = `role.at+${Date.now()}@rbridal.test`;
    const password = 'Bridal@2026';
    const pub = await api();
    const reg = await pub.post('/api/auth/register', { data: { name: 'Vai Trò Thử', email, password }, headers: await authHeaders() });
    expect(reg.status()).toBe(201);
    await setVerified(email);
    const id = (await findUser(email))!.id;

    const before = await api(await loginToken(email, password));
    expect((await before.get('/api/returns')).status(), 'Trước khi đổi vai trò phải bị chặn').toBe(403);

    const admin = await api(await tokenOf('admin'));
    const upd = await admin.put(`/api/admin/users/${id}/role`, { data: { role: 'STAFF' } });
    expect(upd.status()).toBe(200);
    expect((await json(await admin.get(`/api/admin/users/${id}`))).data.role).toBe('STAFF');

    const after = await api(await loginToken(email, password));
    expect((await after.get('/api/returns')).status()).toBe(200);
    actual(`Trước: GET /api/returns 403; PUT role → ${upd.status()}; role mới STAFF; sau: GET /api/returns 200`);

    await admin.put(`/api/admin/users/${id}/role`, { data: { role: 'CUSTOMER' } }); // hậu điều kiện
  });

  // ── Bổ sung ở bản cải tiến v2 ───────────────────────────────────────────
  test('TC46 - Khách hàng không xem, không huỷ được đơn của khách hàng khác', async () => {
    const owner = await api(await tokenOf('customer'));
    const order = await createOrder(await tokenOf('customer'), { price: 4000000 });
    const other = await api(await loginToken(ACCOUNTS.other.email, ACCOUNTS.other.password));
    const view = await other.get(`/api/orders/${order.id}`);
    const cancel = await other.put(`/api/orders/${order.id}/cancel`);
    const still = (await json(await owner.get(`/api/orders/${order.id}`))).data.status;
    actual(`customer4 xem đơn #${order.id} của customer1 → HTTP ${view.status()}; huỷ → HTTP ${cancel.status()}; trạng thái đơn vẫn ${still}`);
    expect(view.status()).toBe(403);
    expect((await json(view)).message).toBe('Bạn không có quyền thực hiện thao tác này');
    expect(cancel.status()).toBe(403);
    expect(still).toBe('PENDING');
    await owner.put(`/api/orders/${order.id}/cancel`);
  });

  test('TC48 - Gọi API với token không hợp lệ hoặc không có token', async () => {
    const bad = await api('khong.hop.le');
    const none = await api();
    const r1 = await bad.get('/api/auth/me');
    const r2 = await none.get('/api/orders/me');
    actual(`Token giả → HTTP ${r1.status()}; không có token → HTTP ${r2.status()}`);
    expect(r1.status()).toBe(401);
    expect(r2.status()).toBe(401);
  });
});
