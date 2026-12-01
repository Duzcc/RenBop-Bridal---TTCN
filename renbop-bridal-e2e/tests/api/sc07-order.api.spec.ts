import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf, createOrder, findProductInStock } from '../../fixtures/api';
import { query } from '../../fixtures/db';

/** SC07 – Đơn hàng ở tầng API */
test.describe('SC07 - Đơn hàng (API) @SC07', () => {
  test('TC35 - Khách hàng huỷ đơn đang chờ xử lý', async () => {
    const token = await tokenOf('customer');
    const order = await createOrder(token, { price: 3000000 });
    expect(order.status).toBe('PENDING');
    const c = await api(token);

    const res = await c.put(`/api/orders/${order.id}/cancel`);
    expect(res.status()).toBe(200);
    expect((await json(await c.get(`/api/orders/${order.id}`))).data.status).toBe('CANCELLED');
    actual(`Đơn #${order.id} PENDING → PUT cancel HTTP ${res.status()} → CANCELLED`);
  });

  test('TC41 - Tổng tiền đơn hàng không bị thay đổi bởi giá do máy khách gửi lên', async () => {
    const stock = await findProductInStock(1);
    const token = await tokenOf('customer');
    const c = await api(token);
    const res = await c.post('/api/orders', {
      data: {
        orderType: 'PURCHASE',
        note: 'AT - giá bị sửa phía máy khách',
        items: [{ productItemId: stock.items[0].id, price: 1000 }],
      },
    });
    const body = await json(res);
    actual(`Gửi giá 1000 cho sản phẩm giá ${stock.price} → HTTP ${res.status()}` + (res.ok() ? `, totalAmount=${Number(body.data.totalAmount)}` : ''));
    try {
      // Mong đợi: hệ thống từ chối (4xx) HOẶC tự tính theo giá bán hiện hành của sản phẩm
      if (res.ok()) {
        expect(Number(body.data.totalAmount), `Giá bán thật ${stock.price}, giá gửi lên 1000`).toBe(stock.price);
      } else {
        expect(res.status()).toBeGreaterThanOrEqual(400);
        expect(res.status()).toBeLessThan(500);
      }
    } finally {
      if (res.ok()) await c.put(`/api/orders/${body.data.id}/cancel`);
    }
  });

  // ── Bổ sung ở bản cải tiến v2 ───────────────────────────────────────────
  test('TC47 - Thuê đồ với ngày trả trước ngày nhận', async () => {
    const stock = await findProductInStock(1);
    const item = stock.items[0];
    const c = await api(await tokenOf('customer'));
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    const res = await c.post('/api/orders', {
      data: { orderType: 'RENTAL', note: 'AT - ngày trả trước ngày nhận',
        items: [{ productItemId: item.id, price: stock.price, rentalStartDate: day(10), rentalEndDate: day(5) }] },
    });
    const body = await json(res);
    const rows = await query('SELECT status FROM product_items WHERE id = $1', [item.id]);
    actual(`Ngày nhận ${day(10)}, ngày trả ${day(5)} → HTTP ${res.status()}` + (res.ok() ? `, đơn #${body.data.id} được tạo` : '') + `; biến thể ${item.id} ở trạng thái ${rows[0].status}`);
    try {
      expect(res.status()).toBe(400);
      expect(rows[0].status).toBe('AVAILABLE');
    } finally {
      if (res.ok()) {
        await c.put(`/api/orders/${body.data.id}/cancel`);
        await query(`UPDATE product_items SET status = 'AVAILABLE' WHERE id = $1`, [item.id]);
      }
    }
  });
});
