import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf, createOrder } from '../../fixtures/api';

/** SC08 – Ràng buộc cập nhật trạng thái đơn (BR11) ở tầng API */
test.describe('SC08 - Trạng thái đơn (API) @SC08', () => {
  test('TC37 - Cập nhật trạng thái đơn với giá trị rỗng', async () => {
    const order = await createOrder(await tokenOf('customer'), { price: 2000000 });
    const admin = await api(await tokenOf('admin'));

    const res = await admin.put(`/api/admin/orders/${order.id}/status`, { data: { status: null } });
    expect(res.status()).toBe(400);
    expect((await json(res)).message).toContain('Trạng thái không được để trống');
    expect((await json(await admin.get(`/api/admin/orders/${order.id}`))).data.status).toBe('PENDING');

    actual(`status null → HTTP ${res.status()} "Trạng thái không được để trống"; đơn #${order.id} vẫn PENDING`);
    await (await api(await tokenOf('customer'))).put(`/api/orders/${order.id}/cancel`);
  });
});
