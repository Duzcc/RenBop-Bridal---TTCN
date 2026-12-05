// Đọc dữ liệu thật của một lần chạy từ báo cáo HTML của Playwright (playwright-report/index.html + data/).
// Báo cáo HTML nhúng một tệp zip (base64) chứa từng test: các bước đã chạy (kèm đoạn mã nguồn), thời gian,
// lỗi, chú thích "actual" và đường dẫn tệp đính kèm (ảnh chụp, trace) trong thư mục data/.
import fs from 'node:fs';
import path from 'node:path';
import { readZip } from './zip.mjs';

export const SC_NAMES = {
  SC01: 'Đăng ký tài khoản', SC02: 'Đăng nhập, 2FA, đăng xuất', SC03: 'Phân quyền (RBAC)', SC04: 'Quản lý danh mục',
  SC05: 'Quản lý sản phẩm', SC06: 'Tìm kiếm, lọc', SC07: 'Giỏ hàng, đặt hàng', SC08: 'Trạng thái đơn hàng',
  SC09: 'Dashboard, báo cáo', SC10: 'Giao diện điện thoại', SC11: 'So sánh ảnh giao diện', SC12: 'Khả năng truy cập',
  SC13: 'Lỗi mạng, lỗi API', SC14: 'Hợp đồng API', SC15: 'Đăng ký theo dữ liệu', SC16: 'Bảng quyết định đăng nhập',
  SC17: 'Chuyển trạng thái đơn',
};
// Phân loại theo hướng dẫn BTL: lỗi môi trường → Blocked (giống scripts/dashboard.mjs)
export const ENV_ERR = /tsconfig|ECANCELED|ECONNREFUSED|ERR_CONNECTION_REFUSED|Backend chưa sẵn sàng|Frontend chưa sẵn sàng|browserType\.launch|Executable doesn't exist|EPERM|EACCES/i;
export const stripAnsi = (s = '') => s.replace(/\x1b\[[0-9;]*m/g, '');

export function classify(status, errText = '') {
  if (status === 'passed' || status === 'expected') return 'Pass';
  if (status === 'skipped') return 'Not run';
  if (ENV_ERR.test(errText)) return 'Blocked';
  return 'Fail';
}

export function scOf(tags = [], fileName = '') {
  const t = (tags || []).join(' ').match(/SC\d+/);
  if (t) return t[0];
  const f = String(fileName).match(/sc(\d+)/i);
  return f ? 'SC' + f[1].padStart(2, '0') : null;
}

// Nguồn báo cáo: thư mục (playwright-report) hoặc "tệp.zip#đường/dẫn/playwright-report" (minh chứng đã nén trong evidence/)
export function openSource(src) {
  const [file, inner] = src.split('#');
  if (!inner) return { read: (rel) => { const p = path.join(file, rel); return fs.existsSync(p) ? fs.readFileSync(p) : null; } };
  const zip = readZip(fs.readFileSync(file));
  const want = inner.replace(/\/?$/, '/') + 'index.html';
  const key = [...zip.keys()].find((k) => k === want || k.endsWith('/' + want));
  if (!key) throw new Error(`Không thấy ${want} trong ${file}`);
  const prefix = key.slice(0, -'index.html'.length);
  return { read: (rel) => zip.get(prefix + rel) || null };
}

export function loadReport(reportDir) {
  const src = openSource(reportDir);
  const html = src.read('index.html').toString('utf8');
  const m = html.match(/data:application\/zip;base64,([A-Za-z0-9+/=]+)/);
  if (!m) throw new Error(`Không tìm thấy dữ liệu nhúng trong ${reportDir}/index.html`);
  const zip = readZip(Buffer.from(m[1], 'base64'));
  const meta = JSON.parse(zip.get('report.json').toString('utf8'));
  const tests = [];
  for (const [name, buf] of zip) {
    if (name === 'report.json') continue;
    const file = JSON.parse(buf.toString('utf8'));
    for (const t of file.tests || []) {
      const r = t.results[t.results.length - 1];
      if (!r) continue;
      const tc = (t.title.match(/TC\d+/) || [null])[0];
      const errText = stripAnsi((r.errors || []).map((e) => (typeof e === 'string' ? e : e.message || '')).join('\n'));
      const ann = [...(t.annotations || []), ...(r.annotations || [])];
      tests.push({
        tc, title: t.title, project: t.projectName, file: t.location?.file || file.fileName, line: t.location?.line,
        tags: t.tags || [], sc: scOf(t.tags, file.fileName),
        status: classify(r.status, errText), rawStatus: r.status, duration: r.duration, startTime: r.startTime,
        steps: r.steps || [], errors: errText,
        actual: [...new Set(ann.filter((a) => a.type === 'actual').map((a) => a.description))].join(' | '),
        attachments: (r.attachments || []).map((a) => ({ name: a.name, type: a.contentType, path: a.path || null, body: a.body, read: () => (a.path ? src.read(a.path) : null) })),
      });
    }
  }
  return { meta, tests };
}

// Trích các lần gọi HTTP tới API từ trace.zip (request, mã phản hồi, nội dung) – che mật khẩu và rút gọn token
export function apiCallsFromTrace(traceBuf) {
  if (!traceBuf) return [];
  const files = readZip(traceBuf);
  const calls = [];
  for (const [name, buf] of files) {
    if (!name.endsWith('.network')) continue;
    for (const line of buf.toString('utf8').split('\n')) {
      if (!line.trim()) continue;
      let e; try { e = JSON.parse(line); } catch { continue; }
      const s = e.snapshot; if (!s?.request?.url || !/\/api\//.test(s.request.url)) continue;
      const body = (c) => {
        if (!c) return '';
        if (c.text) return c.text;
        const key = c._file || (c._sha1 ? `resources/${c._sha1}` : null);
        return key && files.get(key) ? files.get(key).toString('utf8') : '';
      };
      calls.push({ ord: e.snapshot.startedDateTime || '',
        method: s.request.method, url: s.request.url.replace(/^https?:\/\/[^/]+/, ''), status: s.response?.status,
        reqBody: mask(body(s.request.postData)), resBody: mask(body(s.response?.content)),
        time: s.time,
      });
    }
  }
  return calls.sort((a, b) => String(a.ord).localeCompare(String(b.ord)));
}

export function mask(text = '') {
  return String(text)
    .replace(/("(?:password|newPassword|currentPassword)"\s*:\s*")[^"]*"/g, '$1••••••"')
    .replace(/("(?:accessToken|refreshToken|tempToken|token)"\s*:\s*")([^"]{10})[^"]*"/g, '$1$2…"');
}
