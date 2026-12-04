import { request } from '@playwright/test';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { ENV, ACCOUNTS } from './env';
import { query } from './db';
import { clearLoginKeys } from './redis';

/**
 * Chạy MỘT lần trước toàn bộ bộ test:
 *  1. Kiểm tra backend, frontend, PostgreSQL, Redis đã sẵn sàng (tiêu chí bắt đầu).
 *  2. Đưa tài khoản kiểm thử về trạng thái tiền điều kiện (đã xác thực email, chưa bật 2FA).
 *  3. Bảo đảm có tài khoản admin theo README (bản dựng mới không tự tạo – xem BUG-03).
 *  4. Xoá khoá Redis login_* để không còn tài khoản bị khoá từ lần chạy trước.
 */
export default async function globalSetup() {
  // Allure: mỗi lần chạy bắt đầu với thư mục kết quả sạch (giữ lịch sử xu hướng);
  // KEEP_ALLURE=1 để gộp nhiều lần chạy vào một báo cáo (vd. test:fast rồi test:rate-limit)
  const allureDir = path.resolve(__dirname, '..', 'allure-results');
  if (process.env.KEEP_ALLURE !== '1' && fs.existsSync(allureDir)) {
    for (const f of fs.readdirSync(allureDir)) if (f !== 'history') fs.rmSync(path.join(allureDir, f), { recursive: true, force: true });
  }
  const ctx = await request.newContext();
  // Chỉ cần backend phản hồi HTTP. Ở bản gốc, /actuator/health yêu cầu đăng nhập (401) và báo DOWN (503)
  // khi chưa cấu hình SMTP, nên không bắt buộc phải là 200.
  const health = await ctx.get(`${ENV.apiUrl}/actuator/health`).catch(() => null);
  if (!health) {
    throw new Error(`Backend chưa sẵn sàng tại ${ENV.apiUrl} (GET /actuator/health). Hãy chạy ./mvnw spring-boot:run trước.`);
  }
  console.log(`[global-setup] Backend phản hồi /actuator/health: HTTP ${health.status()}`);
  const fe = await ctx.get(ENV.baseUrl).catch(() => null);
  if (!fe || !fe.ok()) throw new Error(`Frontend chưa sẵn sàng tại ${ENV.baseUrl}. Hãy chạy npm run dev trong renbop-bridal.`);
  // v4: chế độ chạy nhanh yêu cầu backend đã nới ngưỡng; kiểm tra sớm để báo lỗi rõ ràng thay vì hàng loạt 429
  if (ENV.relaxed) {
    let throttled = 0;
    for (let i = 0; i < 7; i++) {
      const r = await ctx.post(`${ENV.apiUrl}/api/auth/login`, { data: { email: `probe-${Date.now()}-${i}@rbridal.test`, password: 'x' } });
      if (r.status() === 429) throttled++;
    }
    if (throttled) throw new Error('RATE_PROFILE=relaxed nhưng backend vẫn giới hạn 5 yêu cầu/phút. Khởi động backend với '
      + '-Dapp.rate-limit.auth-per-minute=1000 -Dapp.rate-limit.api-per-minute=1000 (xem README) hoặc chạy npm test.');
    console.log('[global-setup] Chế độ chạy nhanh: backend đã nới ngưỡng tần suất.');
  }
  await ctx.dispose();

  // v5 (TC79, BR22): ghi lại trạng thái tài khoản do bản dựng tự tạo, TRƯỚC khi global-setup chỉnh sửa
  const seedRows = await query('SELECT email, role, is_verified FROM users WHERE email = ANY($1)',
    [[ACCOUNTS.admin.email, ACCOUNTS.staff.email, ACCOUNTS.customer.email]]);
  fs.mkdirSync(path.resolve(__dirname, '..', 'results'), { recursive: true });
  fs.writeFileSync(path.resolve(__dirname, '..', 'results', 'seed-check.json'),
    JSON.stringify({ checkedAt: new Date().toISOString(), rows: seedRows }, null, 2));

  // Tài khoản admin
  const admin = await query('SELECT id FROM users WHERE email = $1', [ACCOUNTS.admin.email]);
  if (admin.length === 0) {
    const hash = bcrypt.hashSync(ACCOUNTS.admin.password, 10);
    await query(
      `INSERT INTO users (email, password, full_name, phone, role, is_verified, is_2fa_enabled)
       VALUES ($1, $2, 'Quản Trị Viên', '0901000001', 'ADMIN', TRUE, FALSE)`,
      [ACCOUNTS.admin.email, hash],
    );
    console.log(`[global-setup] Đã tạo tài khoản ${ACCOUNTS.admin.email} (không có sẵn trong CSDL).`);
  }

  // Tiền điều kiện của các tài khoản kiểm thử
  const emails = [ACCOUNTS.admin, ACCOUNTS.staff, ACCOUNTS.customer, ACCOUNTS.lockTest, ACCOUNTS.belowLock, ACCOUNTS.other].map((a) => a.email);
  const updated = await query(
    `UPDATE users SET is_verified = TRUE, is_2fa_enabled = FALSE WHERE email = ANY($1) RETURNING email`,
    [emails],
  );
  const missing = emails.filter((e) => !updated.find((u: any) => u.email === e));
  if (missing.length) throw new Error(`Thiếu tài khoản seed: ${missing.join(', ')}. Hãy để DatabaseSeeder chạy khi khởi động backend.`);

  // TC32 cần một sản phẩm còn ≥ 2 biến thể AVAILABLE cùng size; seeder chỉ tạo mỗi size một chiếc.
  const sameSize = await query(
    `SELECT 1 FROM product_items WHERE status = 'AVAILABLE' AND size IS NOT NULL
     GROUP BY product_id, size HAVING COUNT(*) >= 2 LIMIT 1`,
  );
  if (sameSize.length === 0) {
    const added = await query(
      `INSERT INTO product_items (product_id, sku, size, color, status)
       SELECT product_id, 'E2E-' || product_id || '-' || size || '-' || $1, size, color, 'AVAILABLE'
       FROM product_items WHERE status = 'AVAILABLE' AND size IS NOT NULL
       ORDER BY product_id, id LIMIT 1
       RETURNING sku`,
      [Date.now()],
    );
    if (added.length) console.log(`[global-setup] Đã thêm biến thể ${added[0].sku} để có 2 chiếc cùng size cho TC32.`);
  }

  await clearLoginKeys();
  // Giữ lại .auth-calls.json: các lần gọi trong 60 giây trước (vd. lần chạy vừa xong) vẫn đang chiếm hạn mức.
  console.log('[global-setup] SUT sẵn sàng; tài khoản kiểm thử đã được chuẩn bị; khoá Redis login_* đã xoá.');
}
