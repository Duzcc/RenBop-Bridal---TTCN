import { request, APIRequestContext, APIResponse } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ENV, ACCOUNTS, STORAGE } from './env';
import { getOtp } from './db';

// ─── Giới hạn tần suất (BR08) ────────────────────────────────────────────────
// Backend giới hạn 5 yêu cầu/phút cho /api/auth/login và /api/auth/register, khoá theo
// header X-Forwarded-For nếu có (xem BUG-01). Các hàm tiện ích dùng một IP giả khác nhau
// cho mỗi lần đăng nhập qua API để việc CHUẨN BỊ dữ liệu không bị giới hạn chặn.
// Nếu backend đã sửa lỗi (NO_XFF=1) thì chuyển sang giãn cách 13 giây.

export const fakeIp = () =>
  `10.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PACE_FILE = path.join(__dirname, '..', 'results', '.auth-calls.json');

/**
 * Cải tiến v2 – mô phỏng đúng thuật toán "token bucket" của Bucket4j trong RateLimitFilter:
 * dung lượng 5, nạp lại liên tục 1 lượt mỗi 12 giây (Refill.greedy(5, 1 phút)). Bản v1 coi như
 * "tối đa 4 lần trong 61 giây gần nhất" nên chờ lâu hơn cần thiết.
 *  - limit = 1 : chờ đến khi hạn mức đầy (5 lượt) – dùng trước khi đo giới hạn (TC14).
 *  - limit = 6 : chỉ ghi nhận lần gọi, không chờ (các lần gọi cố ý vượt ngưỡng ở TC14, TC40).
 *  - mặc định  : chờ đến khi còn ít nhất 1 lượt.
 * Lần gọi bị từ chối (429) không tiêu hao lượt, giống Bucket4j.
 */
const CAPACITY = 5;
const REFILL_MS = 12_500; // 12 giây + biên an toàn
/**
 * Cải tiến v3: lưu TRẠNG THÁI xô (số lượt còn lại, thời điểm cập nhật) thay cho danh sách lần gọi trong 5 phút gần nhất.
 * Bản v2 cắt bỏ lịch sử cũ hơn 5 phút nên khi các lần gọi đã dồn dày từ trước, mô hình tưởng xô đầy trong khi xô thật
 * gần cạn → 429 ở TC12, TC15 (lượt 4).
 */
export async function paceAuthCalls(limit = 4) {
  if (ENV.relaxed) return; // v4: ngưỡng đã nới ở môi trường kiểm thử chức năng, không cần chờ
  fs.mkdirSync(path.dirname(PACE_FILE), { recursive: true });
  let st = { tokens: CAPACITY, at: Date.now() };
  try {
    const raw = JSON.parse(fs.readFileSync(PACE_FILE, 'utf8'));
    if (raw && typeof raw.tokens === 'number') st = raw;
  } catch { /* chưa có tệp: xô đầy */ }
  const refill = (now: number) => Math.min(CAPACITY, st.tokens + (now - st.at) / REFILL_MS);
  if (limit !== 6) {
    const need = limit === 1 ? CAPACITY : 1;
    const have = refill(Date.now());
    if (have < need) await sleep((need - have) * REFILL_MS + 300);
  }
  const now = Date.now();
  let tokens = refill(now);
  if (tokens >= 1) tokens -= 1; // yêu cầu bị từ chối (429) không tiêu hao lượt
  fs.writeFileSync(PACE_FILE, JSON.stringify({ tokens, at: now }));
}

export async function authHeaders(): Promise<Record<string, string>> {
  if (ENV.noXff) {
    await paceAuthCalls();
    return {};
  }
  return { 'X-Forwarded-For': fakeIp() };
}

// ─── Ngữ cảnh API ────────────────────────────────────────────────────────────

export async function api(token?: string): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: ENV.apiUrl,
    extraHTTPHeaders: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function json(res: APIResponse): Promise<any> {
  try { return await res.json(); } catch { return null; }
}

/** Gọi POST /api/auth/login (dùng cho chuẩn bị dữ liệu). */
export async function apiLogin(email: string, password: string, ctx?: APIRequestContext) {
  const c = ctx ?? (await api());
  const res = await c.post('/api/auth/login', { data: { email, password }, headers: await authHeaders() });
  return { res, body: await json(res) };
}

/** Đăng nhập và trả về access token; tự xử lý bước OTP (đọc OTP từ CSDL) nếu backend yêu cầu. */
export async function loginToken(email: string, password: string, ctx?: APIRequestContext): Promise<string> {
  const c = ctx ?? (await api());
  const { res, body } = await apiLogin(email, password, c);
  if (!res.ok()) throw new Error(`Đăng nhập ${email} thất bại: ${res.status()} ${body?.message}`);
  if (body.data.requires2Fa) {
    const otp = await getOtp(email);
    const v = await c.post('/api/auth/2fa/verify', { data: { tempToken: body.data.tempToken, code: otp } });
    const vb = await json(v);
    if (!v.ok()) throw new Error(`Xác thực OTP ${email} thất bại: ${v.status()} ${vb?.message}`);
    return vb.data.accessToken;
  }
  return body.data.accessToken;
}

const tokenCache: Record<string, string> = {};
/**
 * Access token của một vai trò. Cải tiến v2: lấy token bằng POST /api/auth/refresh với cookie refreshToken
 * đã lưu ở bước setup (.auth/*.json) – endpoint này không bị giới hạn 5 lần/phút như /api/auth/login,
 * nên không phải chờ hạn mức. Chỉ đăng nhập lại khi không có phiên lưu sẵn.
 */
export async function tokenOf(role: 'admin' | 'staff' | 'customer'): Promise<string> {
  if (tokenCache[role]) return tokenCache[role];
  const file = path.join(__dirname, '..', STORAGE[role]);
  if (fs.existsSync(file)) {
    const state = JSON.parse(fs.readFileSync(file, 'utf8'));
    const cookie = (state.cookies as any[]).find((c) => c.name === 'refreshToken');
    if (cookie) {
      const c = await api();
      const res = await c.post('/api/auth/refresh', { headers: { Cookie: `refreshToken=${cookie.value}` } });
      if (res.ok()) {
        tokenCache[role] = (await res.json()).data.accessToken;
        return tokenCache[role];
      }
    }
  }
  const acc = ACCOUNTS[role];
  tokenCache[role] = await loginToken(acc.email, acc.password);
  return tokenCache[role];
}

// ─── Dữ liệu ─────────────────────────────────────────────────────────────────

/** Chuỗi duy nhất cho mỗi lần chạy, tiền tố AT- để nhận biết và dọn dẹp. */
export const uniq = (prefix: string) => `AT-${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

/** Chỉ giữ lại chữ số, để so sánh số tiền không phụ thuộc định dạng hiển thị. */
export const digits = (s: string | number | null | undefined) => String(s ?? '').replace(/\D/g, '');

export const priceOf = (p: any): number => Number(p.salePrice || p.price || p.basePrice || 0);

/** Sản phẩm có ít nhất `minSameSize` biến thể AVAILABLE cùng một size (để mua số lượng > 1). */
export async function findProductInStock(minSameSize = 1) {
  const c = await api();
  const res = await c.get('/api/products?size=200');
  const products: any[] = (await res.json()).data.content;
  for (const p of products) {
    if (!priceOf(p)) continue;
    const bySize: Record<string, any[]> = {};
    for (const it of p.items ?? []) {
      if (it.status !== 'AVAILABLE' || !it.size) continue;
      (bySize[it.size] ??= []).push(it);
    }
    const size = Object.keys(bySize).find((s) => bySize[s].length >= minSameSize);
    if (size) return { product: p, size, items: bySize[size], price: priceOf(p) };
  }
  throw new Error(`Không có sản phẩm nào còn ${minSameSize} biến thể AVAILABLE cùng size`);
}

/** Tạo nhanh một đơn hàng PENDING cho khách hàng qua API. */
export async function createOrder(customerToken: string, opts: { productItemId?: number | null; price: number; orderType?: string; rentalDays?: [number, number] }) {
  const c = await api(customerToken);
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  const dates = opts.rentalDays ? { rentalStartDate: day(opts.rentalDays[0]), rentalEndDate: day(opts.rentalDays[1]) } : {};
  const res = await c.post('/api/orders', {
    data: {
      orderType: opts.orderType ?? 'PURCHASE',
      note: 'Đơn tạo bởi kiểm thử tự động (AT)',
      items: [{ productItemId: opts.productItemId ?? null, price: opts.price, notes: 'AT', ...dates }],
    },
  });
  const body = await json(res);
  if (!res.ok()) throw new Error(`Tạo đơn thất bại: ${res.status()} ${body?.message}`);
  return body.data;
}
