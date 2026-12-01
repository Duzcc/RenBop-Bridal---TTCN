import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { actual } from '../../fixtures/actual';
import { api, json, authHeaders } from '../../fixtures/api';
import { countUsers } from '../../fixtures/db';

/**
 * SC15 – Kiểm thử hướng dữ liệu: một kịch bản đăng ký chạy với 10 bộ dữ liệu biên/ngoại lệ đọc từ data/register-cases.json
 * (kết quả mong đợi ghi sẵn trong tệp, suy ra từ BR01–BR03). Thêm ca mới chỉ cần thêm một dòng JSON.
 */
type Row = { id: string; case: string; name: string; email: string; password: string; status: number; message?: string };
const rows: Row[] = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/register-cases.json'), 'utf8'));

test.describe('SC15 - Đăng ký với dữ liệu từ tệp JSON @SC15', () => {
  for (const row of rows) {
    test(`TC68 [${row.id}] - ${row.case}`, async () => {
      const email = row.email === '@new' ? `dd${row.id}.${Date.now().toString(36)}@rbridal.test` : row.email;
      const res = await (await api()).post('/api/auth/register', { data: { name: row.name, email, password: row.password }, headers: await authHeaders() });
      const body = await json(res);
      const stored = row.email === '@new' ? await countUsers(email) : 0;
      actual(`name="${row.name}", email="${email}", password="${row.password}" → HTTP ${res.status()} "${body?.message}"; bản ghi trong CSDL: ${stored}`);
      expect(res.status()).toBe(row.status);
      if (row.message) expect(body.message).toContain(row.message);
      expect(stored).toBe(row.status === 201 ? 1 : 0);
    });
  }
});
