// Sinh lại TOÀN BỘ hình đưa vào báo cáo từ minh chứng thật trong thư mục evidence/ (chạy tại renbop-bridal-e2e):
//   npm run hinh:bao-cao                      → ../bao-cao-hinh/
//   node scripts/hinh-bao-cao.mjs --root .. --config scripts/hinh-bao-cao.json
// Cấu hình nêu rõ mỗi hình lấy từ lượt chạy nào, ca nào – nên ai cũng tạo lại được đúng các hình trong báo cáo.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--root', '..'));
const cfg = JSON.parse(fs.readFileSync(opt('--config', 'scripts/hinh-bao-cao.json'), 'utf8'));
const OUT = path.resolve(ROOT, opt('--out', cfg.ra));
const node = (a) => { const r = spawnSync(process.execPath, a, { stdio: 'inherit' }); if (r.status) throw new Error(`Lỗi khi chạy ${a.join(' ')}`); };

fs.mkdirSync(OUT, { recursive: true });
node(['scripts/xu-huong.mjs', '--config', cfg.xuHuong, '--root', ROOT, '--out', path.join(OUT, 'xu-huong')]);
for (const d of cfg.dashboard || []) {
  node(['scripts/dashboard.mjs', '--in', path.join(ROOT, d.nguon), '--out', path.join(OUT, d.thuMuc, 'dashboard.html'), '--png', '--png-dir', path.join(OUT, d.thuMuc),
    '--title', d.tieuDe, '--env', d.moiTruong]);
}
for (const t of cfg.the || []) {
  const src = t.nguon.includes('#') ? `${path.join(ROOT, t.nguon.split('#')[0])}#${t.nguon.split('#')[1]}` : path.join(ROOT, t.nguon);
  node(['scripts/minh-chung.mjs', '--report', src, '--out', path.join(OUT, 'the', t.thuMuc), '--label', t.nhan, '--source', t.nguon, '--only', t.ca.join(',')]);
}
console.log(`Xong. Toàn bộ hình báo cáo ở ${OUT}`);
