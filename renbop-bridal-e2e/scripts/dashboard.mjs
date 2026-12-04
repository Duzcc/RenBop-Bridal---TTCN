// Tạo trang tổng hợp kết quả (bảng + biểu đồ) từ results/results.json của Playwright.
//   node scripts/dashboard.mjs                         → results/dashboard.html
//   node scripts/dashboard.mjs --png                   → thêm ảnh PNG từng bảng/biểu đồ vào results/charts/ (để chèn Word)
//   node scripts/dashboard.mjs --in <tệp.json> --out <tệp.html> --env "macOS 15 · Google Chrome 142" --title "Lượt 9"
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const IN = opt('--in', 'results/results.json');
const OUT = opt('--out', 'results/dashboard.html');
const PNG = args.includes('--png');
const PNG_DIR = opt('--png-dir', path.join(path.dirname(OUT), 'charts'));
const ENV_LABEL = opt('--env', '');
const TITLE = opt('--title', 'Kết quả kiểm thử tự động – Renbop Bridal');

const SC_NAMES = {
  SC01: 'Đăng ký tài khoản', SC02: 'Đăng nhập, 2FA, đăng xuất', SC03: 'Phân quyền (RBAC)', SC04: 'Quản lý danh mục',
  SC05: 'Quản lý sản phẩm', SC06: 'Tìm kiếm, lọc', SC07: 'Giỏ hàng, đặt hàng', SC08: 'Trạng thái đơn hàng',
  SC09: 'Dashboard, báo cáo', SC10: 'Giao diện điện thoại', SC11: 'So sánh ảnh giao diện', SC12: 'Khả năng truy cập',
  SC13: 'Lỗi mạng, lỗi API', SC14: 'Hợp đồng API', SC15: 'Đăng ký theo dữ liệu', SC16: 'Bảng quyết định đăng nhập',
  SC17: 'Chuyển trạng thái đơn',
};
const PROJECT_LABEL = { api: 'API', 'e2e-chromium': 'E2E · Chromium', 'e2e-chrome': 'E2E · Google Chrome', 'e2e-firefox': 'E2E · Firefox', 'e2e-webkit': 'E2E · WebKit (Safari)' };
// Trạng thái theo hướng dẫn BTL: Pass / Fail / Blocked / Not run – màu trạng thái luôn đi kèm nhãn chữ
const ST = {
  Pass: { color: '#0aac23', ink: '#006c10', label: 'Pass', icon: '✓' },
  Fail: { color: '#dc3c3d', ink: '#b3261e', label: 'Fail', icon: '✕' },
  Blocked: { color: '#fbb315', ink: '#7a5200', label: 'Blocked', icon: '!' },
  'Not run': { color: '#b4b4b4', ink: '#555555', label: 'Not run', icon: '–' },
};
const ORDER = ['Pass', 'Fail', 'Blocked', 'Not run'];
const ENV_ERR = /tsconfig|ECANCELED|ECONNREFUSED|ERR_CONNECTION_REFUSED|Backend chưa sẵn sàng|Frontend chưa sẵn sàng|browserType\.launch|Executable doesn't exist|EPERM|EACCES/i;

const strip = (s = '') => s.replace(/\x1b\[[0-9;]*m/g, '');
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmtS = (ms) => (ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const fmtDur = (ms) => { const s = Math.round(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)} phút ${s % 60} giây` : `${s} giây`; };

// ── Đọc kết quả ──────────────────────────────────────────────────────────────
const data = JSON.parse(fs.readFileSync(IN, 'utf8'));
const execs = []; // mỗi lần thực thi
(function walk(suites) {
  for (const s of suites) {
    for (const sp of s.specs || []) {
      for (const t of sp.tests) {
        const results = t.results.length ? t.results : [{ status: 'skipped', duration: 0, errors: [] }];
        for (const r of results) {
          const err = strip(r.error?.message || r.errors?.[0]?.message || '');
          execs.push({ project: t.projectName, title: sp.title, file: sp.file, status: r.status, duration: r.duration, err, start: r.startTime });
        }
      }
    }
    walk(s.suites || []);
  }
})(data.suites);

const classify = (e) => {
  if (e.status === 'passed') return 'Pass';
  if (e.status === 'skipped') return 'Not run';
  if (ENV_ERR.test(e.err) || (e.duration < 50 && e.err)) return 'Blocked';
  return 'Fail';
};
const worst = (a, b) => (['Fail', 'Blocked', 'Not run', 'Pass'].indexOf(a) <= ['Fail', 'Blocked', 'Not run', 'Pass'].indexOf(b) ? a : b);

const setup = execs.filter((e) => e.project === 'setup');
const cases = new Map(); // khoá: dự án + mã TC
for (const e of execs.filter((x) => x.project !== 'setup')) {
  const tc = (e.title.match(/TC\d+/) || [e.title])[0];
  const sc = (path.basename(e.file).match(/sc(\d+)/i) || [, '?'])[1];
  const key = `${e.project}|${tc}`;
  const st = classify(e);
  const c = cases.get(key) || { tc, sc: `SC${sc.padStart(2, '0')}`, project: e.project, name: e.title.replace(/^TC\d+\s*-\s*/, '').replace(/\s*@[\w-]+/g, ''), status: 'Pass', duration: 0, runs: 0, err: '' };
  c.status = c.runs === 0 ? st : worst(c.status, st);
  c.duration += e.duration; c.runs += 1;
  if (st !== 'Pass' && !c.err) c.err = e.err.split('\n').find((l) => l.trim()) || '';
  cases.set(key, c);
}
const list = [...cases.values()].sort((a, b) => a.project.localeCompare(b.project) || +a.tc.slice(2) - +b.tc.slice(2));
const count = (arr) => Object.fromEntries(ORDER.map((s) => [s, arr.filter((c) => c.status === s).length]));
const tot = count(list);
const passRate = tot.Pass + tot.Fail ? (tot.Pass / (tot.Pass + tot.Fail)) * 100 : 0;
const projects = [...new Set(list.map((c) => c.project))];
const scenarios = [...new Set(list.map((c) => c.sc))].sort();
const bySc = scenarios.map((sc) => { const a = list.filter((c) => c.sc === sc); return { sc, name: SC_NAMES[sc] || sc, n: a.length, ...count(a), dur: a.reduce((s, c) => s + c.duration, 0) }; });
const byProj = projects.map((p) => { const a = list.filter((c) => c.project === p); return { p, n: a.length, ...count(a), dur: a.reduce((s, c) => s + c.duration, 0) }; });
const start = new Date(data.stats.startTime);
const startVN = start.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
const execPass = execs.filter((e) => e.status === 'passed').length;

// ── Biểu đồ SVG ──────────────────────────────────────────────────────────────
function stackedBars(rows, { labelW = 230, width = 860, rowH = 26, gap = 10, unit = 'ca' } = {}) {
  const raw = Math.max(1, ...rows.map((r) => ORDER.reduce((s, k) => s + r[k], 0)));
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find((v) => raw / v <= 5) || 200; const max = Math.ceil(raw / step) * step;
  const plotW = width - labelW - 70; const h = rows.length * (rowH + gap) + 30;
  let svg = `<svg viewBox="0 0 ${width} ${h}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">`;
  for (let v = 0; v <= max; v += step) { const x = labelW + (plotW * v) / max; svg += `<line x1="${x}" x2="${x}" y1="0" y2="${h - 24}" stroke="#ececec"/><text x="${x}" y="${h - 8}" class="ax" text-anchor="middle">${v}</text>`; }
  rows.forEach((r, i) => {
    const y = i * (rowH + gap) + 4; let x = labelW;
    svg += `<text x="${labelW - 10}" y="${y + rowH / 2 + 4}" class="lb" text-anchor="end">${esc(r.label)}</text>`;
    const total = ORDER.reduce((s, k) => s + r[k], 0);
    for (const k of ORDER) {
      if (!r[k]) continue; const w = (plotW * r[k]) / max;
      svg += `<rect x="${x}" y="${y}" width="${Math.max(w - 2, 1)}" height="${rowH}" rx="3" fill="${ST[k].color}"><title>${esc(r.label)} – ${k}: ${r[k]} ${unit}</title></rect>`;
      if (w > 26) svg += `<text x="${x + w / 2 - 1}" y="${y + rowH / 2 + 4}" class="in" text-anchor="middle" fill="${k === 'Blocked' ? '#0b0b0b' : '#fff'}">${r[k]}</text>`;
      x += w;
    }
    svg += `<text x="${x + 8}" y="${y + rowH / 2 + 4}" class="lb2">${total}</text>`;
  });
  return svg + '</svg>';
}
function hbars(rows, { labelW = 230, width = 860, rowH = 20, gap = 9, color = '#257de0', fmt = (v) => v } = {}) {
  const max = Math.max(1, ...rows.map((r) => r.v)); const plotW = width - labelW - 90; const h = rows.length * (rowH + gap) + 6;
  let svg = `<svg viewBox="0 0 ${width} ${h}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">`;
  rows.forEach((r, i) => {
    const y = i * (rowH + gap) + 3; const w = Math.max((plotW * r.v) / max, 2);
    svg += `<text x="${labelW - 10}" y="${y + rowH / 2 + 4}" class="lb" text-anchor="end">${esc(r.label)}</text>`;
    svg += `<rect x="${labelW}" y="${y}" width="${w}" height="${rowH}" rx="3" fill="${color}"><title>${esc(r.label)}: ${fmt(r.v)}</title></rect>`;
    svg += `<text x="${labelW + w + 8}" y="${y + rowH / 2 + 4}" class="lb2">${fmt(r.v)}</text>`;
  });
  return svg + '</svg>';
}
function ring(c) { // vòng tròn tỷ lệ trạng thái (mỗi phần có nhãn ở chú thích)
  const total = ORDER.reduce((s, k) => s + c[k], 0) || 1; const R = 62, r = 42, cx = 80, cy = 80; let a0 = -Math.PI / 2; let svg = `<svg viewBox="0 0 160 160" width="160" height="160" xmlns="http://www.w3.org/2000/svg">`;
  for (const k of ORDER) {
    if (!c[k]) continue; const a1 = a0 + (2 * Math.PI * c[k]) / total; const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad, ang) => `${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`;
    svg += c[k] === total ? `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${ST[k].color}" stroke-width="${R - r}"><title>${k}: ${c[k]}</title></circle>`
      : `<path d="M${p(R, a0)} A${R},${R} 0 ${large} 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 ${large} 0 ${p(r, a0)} Z" fill="${ST[k].color}" stroke="#fff" stroke-width="2"><title>${k}: ${c[k]}</title></path>`;
    a0 = a1;
  }
  return svg + `<text x="80" y="78" text-anchor="middle" class="big">${passRate.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</text><text x="80" y="98" text-anchor="middle" class="ax">tỷ lệ đạt</text></svg>`;
}
const legend = () => `<div class="legend">${ORDER.map((k) => `<span><i style="background:${ST[k].color}"></i>${k}</span>`).join('')}</div>`;
const badge = (s) => `<span class="badge" style="--c:${ST[s].color};--k:${ST[s].ink}">${ST[s].icon} ${s}</span>`;

// ── Trang HTML ───────────────────────────────────────────────────────────────
const blocked = list.filter((c) => c.status === 'Blocked'); const failed = list.filter((c) => c.status === 'Fail');
const notes = [];
if (blocked.length) notes.push(`<b>${blocked.length} ca Blocked</b> – không thực thi được do lỗi môi trường (ví dụ: <code>${esc(blocked[0].err.slice(0, 120))}</code>). Đây không phải lỗi của hệ thống; cần khắc phục môi trường rồi chạy lại.`);
if (tot['Not run']) notes.push(`<b>${tot['Not run']} ca Not run</b> – bị bỏ qua vì ca đứng trước trong cùng chuỗi tuần tự (serial) không chạy được, hoặc bị lọc theo nhãn.`);
if (failed.length) notes.push(`<b>${failed.length} ca Fail</b> – kết quả thực tế khác kết quả mong đợi; xem cột "Ghi chú" và trace trong báo cáo HTML của Playwright.`);
if (!notes.length) notes.push('Tất cả các ca đã thực thi đều đạt.');

const slow = [...list].sort((a, b) => b.duration - a.duration).slice(0, 10);
const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE)}</title><style>
:root{--ink:#191919;--ink2:#666;--line:#e6e6e6;--bg:#f6f5f2;--card:#fff;--accent:#86672F}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:28px 24px 48px}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid var(--accent);padding-bottom:14px;margin-bottom:22px}
h1{font-size:22px;margin:0;letter-spacing:-.01em}h2{font-size:16px;margin:0 0 4px}.sub{color:var(--ink2);font-size:13px}
.meta{text-align:right;color:var(--ink2);font-size:12.5px;line-height:1.6}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:18px 20px;margin-bottom:18px}
.kpis{display:grid;grid-template-columns:170px repeat(4,1fr);gap:14px;align-items:stretch}
.kpi{border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;justify-content:center}
.kpi .n{font-size:28px;font-weight:650;line-height:1.1}.kpi .t{color:var(--ink2);font-size:12.5px}.kpi .bar{height:4px;border-radius:2px;margin-top:8px}
.ringbox{display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:8px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}.facts div{font-size:12.5px;color:var(--ink2)}.facts b{display:block;color:var(--ink);font-size:14px}
.legend{display:flex;gap:16px;font-size:12.5px;color:var(--ink2);margin:6px 0 10px}.legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
svg .lb{font-size:12.5px;fill:#333}svg .lb2{font-size:12px;fill:#333;font-weight:600}svg .ax{font-size:11px;fill:#888}svg .in{font-size:11.5px;font-weight:600}svg .big{font-size:22px;font-weight:700;fill:#191919}
table{width:100%;border-collapse:collapse;font-size:12.8px}th{background:#f3efe6;text-align:left;font-weight:600;padding:7px 8px;border-bottom:1px solid #ddd3c0;white-space:nowrap}
td{padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}tr:nth-child(even) td{background:#fbfaf8}td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
.badge{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11.5px;font-weight:600;color:var(--k);background:color-mix(in srgb,var(--c) 18%,#fff);border:1px solid color-mix(in srgb,var(--c) 55%,#fff);white-space:nowrap}
.note{font-size:12px;color:var(--ink2);max-width:360px;word-break:break-word}.notes li{margin:4px 0}code{font-size:11.5px;background:#f2f2f2;padding:1px 4px;border-radius:3px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.two .card{margin-bottom:0}
@media (max-width:820px){.kpis{grid-template-columns:1fr 1fr}.two{grid-template-columns:1fr}.facts{grid-template-columns:1fr 1fr}}
@media print{body{background:#fff}.card{break-inside:avoid}}
</style></head><body><div class="wrap">
<header><div><h1>${esc(TITLE)}</h1><div class="sub">Sinh tự động từ ${esc(path.basename(IN))} bằng scripts/dashboard.mjs · Playwright ${esc(data.config.version || '')}</div></div>
<div class="meta">Bắt đầu: ${esc(startVN)}<br>Thời gian chạy: ${fmtDur(data.stats.duration)}${ENV_LABEL ? `<br>${esc(ENV_LABEL)}` : ''}</div></header>

<section class="card" data-export="01-tong-quan">
<h2>Tổng quan lượt chạy</h2><div class="sub" style="margin-bottom:12px">Tính theo test case (mỗi mã TC trên mỗi dự án tính một lần); tỷ lệ đạt = Pass / (Pass + Fail)</div>
<div class="kpis"><div class="ringbox">${ring(tot)}</div>
${ORDER.map((k) => `<div class="kpi"><div class="n" style="color:${ST[k].ink}">${tot[k]}</div><div class="t">${ST[k].icon} ${k}</div><div class="bar" style="background:${ST[k].color}"></div></div>`).join('')}</div>
<div class="facts"><div>Test case đã thực thi (Pass + Fail)<b>${tot.Pass + tot.Fail}/${list.length} (${Math.round(((tot.Pass + tot.Fail) / list.length) * 100)}%)</b></div><div>Lần thực thi (gồm ${setup.length} bước chuẩn bị)<b>${execPass}/${execs.length} đạt</b></div>
<div>Dự án<b style="font-size:13px">${projects.map((p) => PROJECT_LABEL[p] || p).join(', ')}</b></div><div>Số luồng · chạy lại khi lỗi<b>${data.config.metadata?.actualWorkers ?? '-'} · ${data.config.projects?.[0]?.retries ?? 0}</b></div></div>
</section>

<section class="card" data-export="02-theo-kich-ban"><h2>Kết quả theo kịch bản kiểm thử</h2>${legend()}
${stackedBars(bySc.map((r) => ({ ...r, label: `${r.sc} · ${r.name}` })))}</section>

<div class="two">
<section class="card" data-export="03-theo-du-an"><h2>Theo nhóm / trình duyệt</h2>${legend()}
${stackedBars(byProj.map((r) => ({ ...r, label: PROJECT_LABEL[r.p] || r.p })), { labelW: 160, width: 520, rowH: 30 })}</section>
<section class="card" data-export="04-ca-cham-nhat"><h2>10 ca chạy lâu nhất (giây)</h2><div class="sub" style="margin-bottom:8px">Gồm cả thời gian chờ hạn mức đăng nhập nếu chạy với cấu hình production</div>
${hbars(slow.map((c) => ({ label: `${c.tc} · ${c.name.slice(0, 22)}${c.name.length > 22 ? '…' : ''}`, v: c.duration / 1000 })), { labelW: 220, width: 520, fmt: (v) => v.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) })}</section>
</div><div style="height:18px"></div>

<section class="card" data-export="05-bang-kich-ban"><h2>Bảng thống kê theo kịch bản</h2>
<table><thead><tr><th>Mã</th><th>Kịch bản</th><th class="num">Số ca</th><th class="num">Pass</th><th class="num">Fail</th><th class="num">Blocked</th><th class="num">Not run</th><th class="num">Thời gian (s)</th></tr></thead><tbody>
${bySc.map((r) => `<tr><td>${r.sc}</td><td>${esc(r.name)}</td><td class="num">${r.n}</td><td class="num">${r.Pass}</td><td class="num">${r.Fail}</td><td class="num">${r.Blocked}</td><td class="num">${r['Not run']}</td><td class="num">${fmtS(r.dur)}</td></tr>`).join('')}
<tr><td colspan="2"><b>Tổng</b></td><td class="num"><b>${list.length}</b></td><td class="num"><b>${tot.Pass}</b></td><td class="num"><b>${tot.Fail}</b></td><td class="num"><b>${tot.Blocked}</b></td><td class="num"><b>${tot['Not run']}</b></td><td class="num"><b>${fmtS(list.reduce((s, c) => s + c.duration, 0))}</b></td></tr>
</tbody></table></section>

<section class="card" data-export="06-nhan-xet"><h2>Nhận xét tự động</h2><ul class="notes">${notes.map((n) => `<li>${n}</li>`).join('')}</ul></section>

<section class="card" data-export="07-chi-tiet"><h2>Chi tiết từng test case</h2>
<table><thead><tr><th>Mã TC</th><th>Tên ca</th><th>Kịch bản</th><th>Dự án</th><th>Trạng thái</th><th class="num">Thời gian (s)</th><th>Ghi chú</th></tr></thead><tbody>
${list.map((c) => `<tr><td>${c.tc}</td><td>${esc(c.name)}${c.runs > 1 ? ` <span class="sub">(${c.runs} bộ dữ liệu)</span>` : ''}</td><td>${c.sc}</td><td>${esc(PROJECT_LABEL[c.project] || c.project)}</td><td>${badge(c.status)}</td><td class="num">${fmtS(c.duration)}</td><td class="note">${esc(c.err.slice(0, 160))}</td></tr>`).join('')}
</tbody></table></section>
</div></body></html>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log(`Đã tạo ${OUT}: ${list.length} ca – Pass ${tot.Pass}, Fail ${tot.Fail}, Blocked ${tot.Blocked}, Not run ${tot['Not run']}; tỷ lệ đạt ${passRate.toFixed(1)}% (Pass/(Pass+Fail))`);

if (PNG) {
  const { chromium } = await import('@playwright/test');
  let browser;
  try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await page.goto('file://' + path.resolve(OUT));
  fs.mkdirSync(PNG_DIR, { recursive: true });
  for (const el of await page.locator('[data-export]').all()) {
    const name = await el.getAttribute('data-export');
    await el.screenshot({ path: path.join(PNG_DIR, `${name}.png`) });
  }
  await browser.close();
  console.log(`Đã xuất ảnh PNG vào ${PNG_DIR}/`);
}
