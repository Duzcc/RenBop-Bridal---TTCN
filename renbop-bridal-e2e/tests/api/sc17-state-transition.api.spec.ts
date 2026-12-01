import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf, createOrder, findProductInStock } from '../../fixtures/api';
import { query } from '../../fixtures/db';

/**
 * SC17 – Kiểm thử chuyển trạng thái đơn hàng (BR15).
 * Chuyển hợp lệ: PENDING→IN_PROGRESS, IN_PROGRESS→COMPLETED, PENDING→CANCELLED, IN_PROGRESS→CANCELLED.
 * COMPLETED và CANCELLED là trạng thái cuối: mọi chuyển tiếp từ đó bị từ chối (400), trạng thái và tồn kho giữ nguyên.
 */
const itemStatus = async (id: number) => (await query('SELECT status FROM product_items WHERE id = $1', [id]))[0]?.status;

// Dùng đơn THUÊ (ngày nhận +3, ngày trả +6) để biến thể chuyển sang RENTED – thấy được tác động của trạng thái đơn lên tồn kho
async function newOrderWithItem() {
  const stock = await findProductInStock(1);
  const item = stock.items[0];
  const order = await createOrder(await tokenOf('customer'), { productItemId: item.id, price: stock.price, orderType: 'RENTAL', rentalDays: [3, 6] });
  return { order, itemId: item.id as number };
}
async function setStatus(id: number, status: unknown) {
  const res = await (await api(await tokenOf('admin'))).put(`/api/admin/orders/${id}/status`, { data: { status } });
  return { code: res.status(), body: await json(res) };
}
async function statusOf(id: number) {
  return (await json(await (await api(await tokenOf('admin'))).get(`/api/admin/orders/${id}`))).data.status;
}

test.describe('SC17 - Chuyển trạng thái đơn hàng @SC17', () => {
  test('TC73 - Luồng hợp lệ PENDING → IN_PROGRESS → COMPLETED', async () => {
    const { order } = await newOrderWithItem();
    const a = await setStatus(order.id, 'IN_PROGRESS');
    const b = await setStatus(order.id, 'COMPLETED');
    const final = await statusOf(order.id);
    actual(`Đơn #${order.id}: PENDING→IN_PROGRESS HTTP ${a.code}; IN_PROGRESS→COMPLETED HTTP ${b.code}; trạng thái cuối ${final}`);
    expect([a.code, b.code]).toEqual([200, 200]);
    expect(final).toBe('COMPLETED');
  });

  test('TC74 - IN_PROGRESS → CANCELLED trả biến thể về kho', async () => {
    const { order, itemId } = await newOrderWithItem();
    const before = await itemStatus(itemId);
    await setStatus(order.id, 'IN_PROGRESS');
    const c = await setStatus(order.id, 'CANCELLED');
    const after = await itemStatus(itemId);
    actual(`Đơn #${order.id}: biến thể ${itemId} ${before} → huỷ (HTTP ${c.code}) → ${after}; trạng thái đơn ${await statusOf(order.id)}`);
    expect(before).toBe('RENTED');
    expect(c.code).toBe(200);
    expect(after).toBe('AVAILABLE');
  });

  test('TC75 - Không cho mở lại đơn đã huỷ (CANCELLED → IN_PROGRESS)', async () => {
    const { order, itemId } = await newOrderWithItem();
    await setStatus(order.id, 'CANCELLED');
    const r = await setStatus(order.id, 'IN_PROGRESS');
    const st = await statusOf(order.id);
    const item = await itemStatus(itemId);
    actual(`Đơn #${order.id} đã huỷ → yêu cầu IN_PROGRESS: HTTP ${r.code} "${r.body?.message}"; trạng thái đơn ${st}; biến thể ${itemId}: ${item}`);
    try {
      expect(r.code).toBe(400);
      expect(st).toBe('CANCELLED');
    } finally {
      if (st !== 'CANCELLED') await query(`UPDATE orders SET status = 'CANCELLED' WHERE id = $1`, [order.id]);
    }
  });

  test('TC76 - Không cho quay lại PENDING từ đơn đã hoàn thành (COMPLETED → PENDING)', async () => {
    const { order } = await newOrderWithItem();
    await setStatus(order.id, 'IN_PROGRESS');
    await setStatus(order.id, 'COMPLETED');
    const r = await setStatus(order.id, 'PENDING');
    const st = await statusOf(order.id);
    actual(`Đơn #${order.id} COMPLETED → yêu cầu PENDING: HTTP ${r.code} "${r.body?.message}"; trạng thái sau đó ${st}`);
    try {
      expect(r.code).toBe(400);
      expect(st).toBe('COMPLETED');
    } finally {
      if (st !== 'COMPLETED') await query(`UPDATE orders SET status = 'COMPLETED' WHERE id = $1`, [order.id]);
    }
  });

  test('TC77 - Không cho hoàn thành đơn đã huỷ (CANCELLED → COMPLETED)', async () => {
    const { order, itemId } = await newOrderWithItem();
    await setStatus(order.id, 'CANCELLED');
    const r = await setStatus(order.id, 'COMPLETED');
    const st = await statusOf(order.id);
    actual(`Đơn #${order.id} đã huỷ → yêu cầu COMPLETED: HTTP ${r.code} "${r.body?.message}"; trạng thái ${st}; biến thể ${itemId}: ${await itemStatus(itemId)}`);
    try {
      expect(r.code).toBe(400);
      expect(st).toBe('CANCELLED');
    } finally {
      if (st !== 'CANCELLED') await query(`UPDATE orders SET status = 'CANCELLED' WHERE id = $1`, [order.id]);
    }
  });

  test('TC78 - Giá trị trạng thái không tồn tại ("SHIPPED")', async () => {
    const { order } = await newOrderWithItem();
    const r = await setStatus(order.id, 'SHIPPED');
    const st = await statusOf(order.id);
    actual(`status = "SHIPPED" → HTTP ${r.code} "${r.body?.message}"; trạng thái đơn ${st}`);
    expect(r.code).toBe(400);
    expect(r.body?.message).toBeTruthy();
    expect(st).toBe('PENDING');
    await setStatus(order.id, 'CANCELLED');
  });
});
