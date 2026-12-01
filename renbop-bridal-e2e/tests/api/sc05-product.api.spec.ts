import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf, uniq } from '../../fixtures/api';

/** SC05 – Ràng buộc giá sản phẩm (BR10) ở tầng API */
test.describe('SC05 - Sản phẩm (API) @SC05', () => {
  test('TC26 - Giá trị biên giá sản phẩm (−1 và 0)', async () => {
    const admin = await api(await tokenOf('admin'));
    const name = `Biên giá ${uniq('PRC')}`;

    const neg = await admin.post('/api/products', { data: { name: `${name}-am`, basePrice: -1 } });
    expect(neg.status()).toBe(400);
    expect((await json(neg)).message).toContain('Giá không được số âm');
    const check = await admin.get(`/api/products?keyword=${encodeURIComponent(name + '-am')}`);
    expect((await json(check)).data.content).toHaveLength(0);

    const zero = await admin.post('/api/products', { data: { name: `${name}-0`, basePrice: 0 } });
    expect(zero.status()).toBe(201);
    const p = (await json(zero)).data;
    expect(Number(p.basePrice)).toBe(0);
    actual(`basePrice −1 → HTTP ${neg.status()} "Giá không được số âm"; basePrice 0 → HTTP ${zero.status()}, đã tạo id=${p.id}`);
    await admin.delete(`/api/products/${p.id}`);
  });
});
