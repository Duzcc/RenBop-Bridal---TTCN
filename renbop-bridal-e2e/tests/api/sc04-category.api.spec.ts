import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { api, json, tokenOf } from '../../fixtures/api';

/** SC04 – Ràng buộc tên danh mục (BR09) ở tầng API */
test.describe('SC04 - Danh mục (API) @SC04', () => {
  test('TC21 - Thêm danh mục với tên rỗng', async () => {
    const admin = await api(await tokenOf('admin'));
    const before = (await json(await admin.get('/api/categories'))).data.length;
    const res = await admin.post('/api/categories', { data: { name: '' } });
    expect(res.status()).toBe(400);
    expect((await json(res)).message).toContain('Tên danh mục không được để trống');
    expect((await json(await admin.get('/api/categories'))).data.length).toBe(before);
    actual(`HTTP ${res.status()} "Tên danh mục không được để trống"; số danh mục vẫn là ${before}`);
  });

  test('TC22 - Giá trị biên độ dài tên danh mục (100 và 101 ký tự)', async () => {
    const admin = await api(await tokenOf('admin'));
    const stamp = Date.now().toString(36);
    const n100 = ('AT' + stamp).padEnd(100, 'x');
    const n101 = ('AT' + stamp).padEnd(101, 'y');
    expect(n100.length).toBe(100);
    expect(n101.length).toBe(101);

    const r100 = await admin.post('/api/categories', { data: { name: n100 } });
    expect(r100.status(), 'Tên 100 ký tự phải được chấp nhận').toBeGreaterThanOrEqual(200);
    expect(r100.status()).toBeLessThan(300);
    const created = (await json(r100)).data;

    const r101 = await admin.post('/api/categories', { data: { name: n101 } });
    expect(r101.status()).toBe(400);
    expect((await json(r101)).message).toContain('Tên danh mục không được quá 100 ký tự');

    actual(`100 ký tự → HTTP ${r100.status()}; 101 ký tự → HTTP ${r101.status()} "Tên danh mục không được quá 100 ký tự"`);
    if (created?.id) await admin.delete(`/api/categories/${created.id}`);
  });
});
