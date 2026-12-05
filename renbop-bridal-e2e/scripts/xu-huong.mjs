// Biểu đồ xu hướng qua nhiều lượt chạy, vẽ từ các tệp results.json THẬT của Playwright.
//   node scripts/xu-huong.mjs                       → đọc lịch sử results/lich-su/*.json (do reporters/sinh-hinh.ts lưu sau mỗi lần chạy)
//   node scripts/xu-huong.mjs --config scripts/xu-huong.luot.json --root .. --out results/hinh/xu-huong
// Tệp cấu hình: [{ "nhan": "L1", "moTa": "Lượt 1 – bản gốc", "nguon": ["evidence/run-01-ban-goc.zip#run-01-ban-goc/results/results.json"] }, …]
// Mỗi nguồn là đường dẫn results.json, hoặc "tệp.zip#đường/dẫn/trong/zip/results.json". Nhiều nguồn của cùng một lượt được gộp
// (ví dụ chế độ nhanh + nhóm @rate-limit). Một test case lấy trạng thái xấu nhất trong các lần thực thi của nó ở lượt đó.
// Kết quả: xu-huong-ket-qua.png, ma-tran-trang-thai.png, thoi-gian-luot.png, xu-huong.json
import fs from 'node:fs';
import path from 'node:path';
import { readZip } from './lib/zip.mjs';
import { classify, stripAnsi } from './lib/report.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ROOT = opt('--root', '.');
const OUT = opt('--out', 'results/hinh/xu-huong');
const CONFIG = opt('--config', '');
const ORDER = ['Pass', 'Fail', 'Blocked', 'Not run'];
const COLOR = { Pass: '#0aac23', Fail: '#dc3c3d', Blocked: '#fbb315', 'Not run': '#b4b4b4', '—': '#f1f1f1' };
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function readSource(src) {
  const [file, inner] = src.split('#');
  const p = path.resolve(ROOT, file);
  if (!inner) return JSON.parse(fs.readFileSync(p, 'utf8'));
  const zip = readZip(fs.readFileSync(p));
  const key = [...zip.keys()].find((k) => k === inner || k.endsWith(inner));
  if (!key) throw new Error(`Không thấy ${inner} trong ${file}`);
  return JSON.parse(zip.get(key).toString('utf8'));
}
const worse = (a, b) => (!a ? b : ['Fail', 'Blocked', 'Not run', 'Pass'].indexOf(a) <= ['Fail', 'Blocked', 'Not run', 'Pass'].indexOf(b) ? a : b);
function summarize(jsons) {
  const tc = {}; let duration = 0, execs = 0, start = null;
  for (const d of jsons) {
    duration += d.stats?.duration || 0;
    start = start || d.stats?.startTime;
    (function walk(suites) {
      for (const s of suites || []) {
        for (const sp of s.specs || []) for (const t of sp.tests) {
          if (t.projectName === 'setup') continue;
          const id = (sp.title.match(/TC\d+/) || [null])[0]; if (!id) continue;
          const r = t.results[t.results.length - 1] || { status: 'skipped' };
          const err = stripAnsi(r.error?.message || r.errors?.[0]?.message || '');
          tc[id] = worse(tc[id], classify(r.status, err)); execs++;
        }
        walk(s.suites);
      }
    })(d.suites);
  }
  const count = Object.fromEntries(ORDER.map((k) => [k, Object.values(tc).filter((v) => v === k).length]));
  return { tc, count, duration, execs, start };
}

let runs = [];
if (CONFIG) {
  for (const r of JSON.parse(fs.readFileSync(CONFIG, 'utf8'))) runs.push({ ...r, ...summarize(r.nguon.map(readSource)) });
} else {
  const dir = 'results/lich-su';
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];
  for (const f of files.slice(-15)) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const when = new Date(d.stats.startTime);
    runs.push({ nhan: when.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }), moTa: f, ...summarize([d]) });
  }
}
if (!runs.length) { console.log('Chưa có lượt chạy nào để vẽ xu hướng.'); process.exit(0); }
fs.mkdirSync(OUT, { recursive: true });

// ── 1. Số test case theo trạng thái qua các lượt ─────────────────────────────
// Kích thước tính cho khổ in: rộng 960 px ≈ 16 cm trong Word → chữ 14–15 px ≈ 7–8 pt
const W = 960, H = 610, L = 50, B = 190, T = 72, plotW = W - L - 80, plotH = H - T - B;
const maxN = Math.max(...runs.map((r) => ORDER.reduce((a, k) => a + r.count[k], 0)));
const bw = Math.min(56, (plotW / runs.length) * 0.7);
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Segoe UI,Noto Sans,Arial" font-size="15">
<text x="10" y="24" font-size="18" font-weight="700" fill="#1f4e79">Số test case theo trạng thái và tỷ lệ đạt qua các lượt chạy</text>`;
for (let g = 0; g <= maxN; g += 10) { const y = T + plotH - (plotH * g) / maxN; svg += `<line x1="${L}" x2="${L + plotW}" y1="${y}" y2="${y}" stroke="#e5e5e5"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" fill="#666">${g}</text>`; }
runs.forEach((r, i) => {
  const cx = L + (plotW / runs.length) * (i + 0.5); let y = T + plotH;
  for (const k of ORDER) {
    if (!r.count[k]) continue; const h = (plotH * r.count[k]) / maxN; y -= h;
    svg += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" fill="${COLOR[k]}"/>`;
    if (h > 17) svg += `<text x="${cx}" y="${y + h / 2 + 5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="14">${r.count[k]}</text>`;
  }
  const rate = r.count.Pass + r.count.Fail ? ((100 * r.count.Pass) / (r.count.Pass + r.count.Fail)).toFixed(1).replace('.', ',') + '%' : '–';
  svg += `<text x="${cx}" y="${y - 6}" text-anchor="middle" font-weight="700" fill="#333" font-size="12.5">${rate.replace('100,0%', '100%')}</text>`;
  svg += `<text x="${cx}" y="${T + plotH + 18}" text-anchor="middle" font-weight="700">${esc(r.nhan)}</text>`;
  svg += `<text transform="translate(${cx - 4},${T + plotH + 34}) rotate(45)" font-size="12.5" fill="#555">${esc((r.moTa || '').slice(0, 24))}</text>`;
});
svg += ORDER.map((k, i) => `<rect x="${10 + i * 120}" y="34" width="14" height="14" fill="${COLOR[k]}"/><text x="${30 + i * 120}" y="46">${k}</text>`).join('');
svg += `<text x="10" y="${H - 8}" font-size="12.5" fill="#666">Số trong cột: số test case; trên đỉnh cột: tỷ lệ đạt = Pass / (Pass + Fail).</text></svg>`;
const charts = [['xu-huong-ket-qua', svg]];

// ── 2. Ma trận trạng thái từng test case × lượt ──────────────────────────────
const ids = [...new Set(runs.flatMap((r) => Object.keys(r.tc)))].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)));
const half = Math.ceil(ids.length / 2), cw = 22, rh = 23, lw = 58, top = 112;
const blockW = lw + cw * runs.length + 14;
const MW = blockW * 2 + 20, MH = top + rh * half + 14;
let m = `<svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${MH}" font-family="Segoe UI,Noto Sans,Arial" font-size="14">
<text x="10" y="22" font-size="18" font-weight="700" fill="#1f4e79">Trạng thái của ${ids.length} test case qua ${runs.length} lượt chạy</text>`;
m += [...ORDER, '—'].map((k, i) => `<rect x="${10 + i * 112}" y="34" width="14" height="14" fill="${COLOR[k]}" stroke="#bbb"/><text x="${30 + i * 112}" y="46">${k === '—' ? 'Chưa có ca' : k}</text>`).join('');
for (let b = 0; b < 2; b++) {
  const x0 = 10 + b * (blockW + 20);
  runs.forEach((r, j) => { m += `<text transform="translate(${x0 + lw + j * cw + cw / 2 + 3},${top - 4}) rotate(-70)" font-weight="700" font-size="13">${esc(r.nhan)}</text>`; });
  ids.slice(b * half, (b + 1) * half).forEach((id, i) => {
    const y = top + i * rh;
    m += `<text x="${x0 + lw - 6}" y="${y + 16}" text-anchor="end" font-family="Consolas,monospace" font-weight="700">${id}</text>`;
    runs.forEach((r, j) => { const st = r.tc[id] || '—'; m += `<rect x="${x0 + lw + j * cw}" y="${y}" width="${cw - 2}" height="${rh - 2}" fill="${COLOR[st]}"><title>${id} ${r.nhan}: ${st}</title></rect>`; });
  });
}
m += '</svg>';
charts.push(['ma-tran-trang-thai', m]);

// ── 3. Thời gian chạy mỗi lượt ───────────────────────────────────────────────
const maxD = Math.max(...runs.map((r) => r.duration)) / 60000;
let d = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="430" font-family="Segoe UI,Noto Sans,Arial" font-size="14">
<text x="10" y="24" font-size="18" font-weight="700" fill="#1f4e79">Thời gian chạy mỗi lượt (phút)</text>`;
const ph = 300, step = maxD > 20 ? 5 : maxD > 8 ? 2 : 1;
for (let g = 0; g <= maxD + step; g += step) { const y = 50 + ph - (ph * g) / (Math.ceil(maxD / step) * step); d += `<line x1="${L}" x2="${L + plotW}" y1="${y}" y2="${y}" stroke="#e5e5e5"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" fill="#666">${g}</text>`; }
runs.forEach((r, i) => {
  const cx = L + (plotW / runs.length) * (i + 0.5); const v = r.duration / 60000; const h = (ph * v) / (Math.ceil(maxD / step) * step);
  d += `<rect x="${cx - bw / 2}" y="${50 + ph - h}" width="${bw}" height="${h}" fill="#257de0"/><text x="${cx}" y="${50 + ph - h - 5}" text-anchor="middle" font-weight="700" font-size="13">${v.toFixed(1).replace('.', ',')}</text>`;
  d += `<text x="${cx}" y="${50 + ph + 19}" text-anchor="middle" font-weight="700">${esc(r.nhan)}</text><text x="${cx}" y="${50 + ph + 36}" text-anchor="middle" font-size="12.5" fill="#666">${r.execs} lần</text>`;
});
d += `<text x="10" y="420" font-size="12.5" fill="#666">"n lần": số lần thực thi test, không tính bước chuẩn bị. Thời gian phụ thuộc máy chạy, cấu hình tần suất và mức lưu minh chứng.</text></svg>`;
charts.push(['thoi-gian-luot', d]);

fs.writeFileSync(path.join(OUT, 'xu-huong.json'), JSON.stringify(runs.map(({ nhan, moTa, count, duration, execs, start, tc }) => ({ nhan, moTa, count, duration, execs, start, tc })), null, 2));
const { chromium } = await import('@playwright/test');
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const [name, s] of charts) {
  await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff">${s}</body>`);
  await page.locator('svg').screenshot({ path: path.join(OUT, `${name}.png`) });
  fs.writeFileSync(path.join(OUT, `${name}.svg`), s);
}
await browser.close();
console.log(`Đã vẽ ${charts.length} biểu đồ xu hướng (${runs.length} lượt) vào ${OUT}/`);
