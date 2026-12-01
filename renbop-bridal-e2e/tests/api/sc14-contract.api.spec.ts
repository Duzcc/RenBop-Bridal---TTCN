import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { actual } from '../../fixtures/actual';
import { ACCOUNTS } from '../../fixtures/env';
import { api, json, tokenOf, authHeaders } from '../../fixtures/api';

/**
 * SC14 – Hợp đồng dữ liệu API (BR19): phản hồi đúng cấu trúc ApiResponse { success, message, data, code?, timestamp },
 * đúng trường/kiểu theo DTO (ProductDto, CategoryDto, AuthResponse), không lộ dữ liệu nhạy cảm, lỗi có định dạng thống nhất.
 */
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const category = { type: 'object', required: ['id', 'name', 'slug'], properties: {
  id: { type: 'integer' }, name: { type: 'string', minLength: 1 }, slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
  description: { type: ['string', 'null'] }, imageUrl: { type: ['string', 'null'] }, productCount: { type: ['integer', 'null'], minimum: 0 } } };
const product = { type: 'object', required: ['id', 'name', 'slug', 'basePrice', 'imageUrls', 'category', 'items', 'createdAt'], properties: {
  id: { type: 'integer' }, name: { type: 'string', minLength: 1 }, slug: { type: 'string' },
  basePrice: { type: 'number', minimum: 0 }, salePrice: { type: ['number', 'null'], minimum: 0 },
  imageUrls: { type: 'array', items: { type: 'string' } }, category,
  items: { type: 'array', items: { type: 'object', required: ['id', 'sku', 'status'], properties: {
    id: { type: 'integer' }, sku: { type: 'string' }, size: { type: ['string', 'null'] },
    status: { enum: ['AVAILABLE', 'RENTED', 'MAINTENANCE', 'DAMAGED', 'SOLD'] } } } },
  createdAt: { type: 'string', format: 'date-time' } } };
const envelope = (data: object) => ({ type: 'object', required: ['success', 'message', 'data', 'timestamp'], properties: {
  success: { const: true }, message: { type: 'string' }, data, timestamp: { type: 'string', format: 'date-time' } } });
const errorShape = { type: 'object', required: ['success', 'message', 'code'], properties: {
  success: { const: false }, message: { type: 'string', minLength: 1 }, code: { type: 'string', minLength: 1 } } };

function check(schema: object, body: unknown) {
  const v = ajv.compile(schema);
  const ok = v(body);
  return { ok, errors: (v.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`) };
}
const SENSITIVE = /"(password|twoFactorCode|two_factor_code|refreshToken)"\s*:\s*"[^"]+"/;

test.describe('SC14 - Hợp đồng dữ liệu API @SC14', () => {
  test('TC63 - Danh sách sản phẩm đúng cấu trúc', async () => {
    const res = await (await api()).get('/api/products?size=20');
    expect(res.status()).toBe(200);
    const body = await json(res);
    const r = check(envelope({ type: 'object', required: ['content', 'totalElements'], properties: {
      content: { type: 'array', minItems: 1, items: product }, totalElements: { type: 'integer', minimum: 0 } } }), body);
    actual(`GET /api/products?size=20 → ${res.status()}, ${body.data.content.length}/${body.data.totalElements} sản phẩm; kiểm tra schema: ${r.ok ? 'đạt' : r.errors.slice(0, 3).join('; ')}`);
    expect(r.errors).toEqual([]);
    expect(SENSITIVE.test(JSON.stringify(body))).toBe(false);
  });

  test('TC64 - Chi tiết sản phẩm đúng cấu trúc', async () => {
    const c = await api();
    const first = (await json(await c.get('/api/products?size=1'))).data.content[0];
    const res = await c.get(`/api/products/${first.id}`);
    const body = await json(res);
    const r = check(envelope(product), body);
    actual(`GET /api/products/${first.id} → ${res.status()}, "${body.data?.name}", ${body.data?.items?.length} biến thể; schema: ${r.ok ? 'đạt' : r.errors.slice(0, 3).join('; ')}`);
    expect(res.status()).toBe(200);
    expect(r.errors).toEqual([]);
    expect(body.data.id).toBe(first.id);
  });

  test('TC65 - Danh sách danh mục đúng cấu trúc', async () => {
    const res = await (await api()).get('/api/categories');
    const body = await json(res);
    const list = Array.isArray(body.data) ? body.data : body.data?.content;
    const r = check({ type: 'array', minItems: 1, items: category }, list);
    const slugs = list.map((x: any) => x.slug);
    actual(`GET /api/categories → ${res.status()}, ${list.length} danh mục; schema: ${r.ok ? 'đạt' : r.errors.slice(0, 3).join('; ')}; slug trùng: ${slugs.length - new Set(slugs).size}`);
    expect(res.status()).toBe(200);
    expect(r.errors).toEqual([]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('TC66 - Phản hồi đăng nhập không lộ dữ liệu nhạy cảm', async () => {
    const res = await (await api()).post('/api/auth/login', { data: ACCOUNTS.customer, headers: await authHeaders() });
    const body = await json(res);
    const raw = JSON.stringify(body);
    const cookie = res.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie').map((h) => h.value).join(' | ');
    const r = check(envelope({ type: 'object', required: ['accessToken', 'user'], properties: {
      accessToken: { type: 'string', minLength: 20 }, refreshToken: { type: 'null' },
      user: { type: 'object', required: ['id', 'email', 'role'], properties: { id: { type: 'integer' }, email: { type: 'string', format: 'email' }, role: { enum: ['ADMIN', 'STAFF', 'CUSTOMER'] } } } } }), body);
    actual(`POST /api/auth/login → ${res.status()}; refreshToken trong JSON: ${body.data?.refreshToken === null ? 'null' : 'CÓ'}; cookie: ${/refreshToken=.*HttpOnly/i.test(cookie) ? 'refreshToken HttpOnly' : cookie.slice(0, 60)}; trường nhạy cảm: ${SENSITIVE.test(raw) ? 'CÓ' : 'không'}; schema: ${r.ok ? 'đạt' : r.errors.join('; ')}`);
    expect(res.status()).toBe(200);
    expect(r.errors).toEqual([]);
    expect(SENSITIVE.test(raw)).toBe(false);
    expect(cookie).toMatch(/refreshToken=.*HttpOnly/i);
  });

  test('TC67 - Phản hồi lỗi có định dạng thống nhất (400, 401, 403, 404)', async () => {
    const anon = await api();
    const customer = await api(await tokenOf('customer'));
    const cases: [string, number, () => Promise<any>][] = [
      ['POST /api/auth/register (thiếu dữ liệu)', 400, async () => anon.post('/api/auth/register', { data: {}, headers: await authHeaders() })],
      ['GET /api/orders/me (không token)', 401, () => anon.get('/api/orders/me')],
      ['GET /api/admin/orders (CUSTOMER)', 403, () => customer.get('/api/admin/orders')],
      ['GET /api/products/999999', 404, () => anon.get('/api/products/999999')],
    ];
    const lines: string[] = []; const bad: string[] = [];
    for (const [name, code, call] of cases) {
      const res = await call();
      const body = await json(res);
      const r = check(errorShape, body);
      lines.push(`${name} → ${res.status()} ${body?.code ?? '?'} "${body?.message ?? ''}"`);
      if (res.status() !== code || !r.ok) bad.push(`${name}: HTTP ${res.status()} ${r.errors.join(',')}`);
    }
    actual(lines.join('; '));
    expect(bad).toEqual([]);
  });
});
