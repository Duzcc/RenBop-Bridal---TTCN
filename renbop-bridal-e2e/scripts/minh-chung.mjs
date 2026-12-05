// Sinh "thẻ minh chứng" cho từng test case từ dữ liệu THẬT của một lần chạy (báo cáo HTML Playwright).
// Mỗi thẻ gồm: mã ca, trạng thái, thời gian, kết quả thực tế (actual), toàn bộ các bước Playwright đã chạy
// kèm dòng mã nguồn tương ứng (đặc biệt các bước expect – bước đối chiếu), lỗi nếu có, ảnh chụp màn hình
// cuối ca và – nếu có trace – các lần gọi API (phương thức, đường dẫn, mã phản hồi, nội dung).
//
//   node scripts/minh-chung.mjs                                   → đọc playwright-report/, ghi results/hinh/minh-chung/
//   node scripts/minh-chung.mjs --report <thư mục> --out <thư mục> --label "Lượt 9b – 02/12/2026, Linux"
//   node scripts/minh-chung.mjs --only TC33,TC41 --project e2e-chromium
//
// Được gọi tự động sau mỗi lần chạy bởi reporters/sinh-hinh.ts (tắt bằng SINH_HINH=0).
import fs from 'node:fs';
import path from 'node:path';
import { loadReport, apiCallsFromTrace, SC_NAMES, stripAnsi } from './lib/report.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const REPORT = opt('--report', 'playwright-report');
const OUT = opt('--out', 'results/hinh/minh-chung');
const LABEL = opt('--label', '');
const SOURCE = opt('--source', REPORT.includes('#') ? REPORT.split('#').map((x) => path.basename(x)).join(' → ') : REPORT + '/index.html'); // tên hiển thị của nguồn dữ liệu trên thẻ
const ONLY = (opt('--only', '') || '').split(',').filter(Boolean);
const PROJECT = opt('--project', '');
const FULL = args.includes('--full'); // ảnh PNG đủ mọi bước (mặc định: rút gọn cho báo cáo Word; index.html luôn đủ)
const WIDE = args.includes('--rong'); // ảnh PNG bố cục 2 cột 1240 px như index.html (mặc định: 1 cột 860 px, chữ to, để in A4)

const { meta, tests } = loadReport(REPORT);
const runDate = new Date(meta.startTime).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const label = LABEL || `Lần chạy ${runDate}`;

const ST = { Pass: ['#0a7d1e', '#e3f5e6', '✓'], Fail: ['#b3261e', '#fde7e6', '✕'], Blocked: ['#7a5200', '#fff3d6', '!'], 'Not run': ['#555', '#eee', '–'] };
function errShort(e) {
  const lines = e.split('\n').map((l) => l.replace(/\s+$/, '')).filter(Boolean);
  const keep = lines.filter((l) => /^(Error|expect|Expected|Received|Timed out|Call log|\s*>\s*\d+ \|)/.test(l.trim()) || /^\s*-\s/.test(l)).slice(0, 8);
  return (keep.length ? keep : lines.slice(0, 6)).join('\n');
}
const hl = (s) => esc(s).replace(/(&quot;(?:totalAmount|status|price|basePrice|salePrice|message|code|success|requires2Fa|role|isVerified)&quot;\s*:\s*(?:&quot;[^&]*&quot;|[\w.\-]+))/g, '<mark>$1</mark>');
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ms = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} s` : `${Math.round(v)} ms`);

// Dòng mã nguồn mà bước đã chạy: lấy từ "snippet" do Playwright lưu (dòng có dấu ^ bên dưới)
function sourceLine(step) {
  if (!step.snippet) return '';
  const lines = step.snippet.split('\n');
  const caret = lines.findIndex((l) => /^\s*\|\s*\^/.test(l));
  const src = caret > 0 ? lines[caret - 1] : lines.find((l) => /^\s*>?\s*\d+\s*\|/.test(l)) || '';
  return src.replace(/^\s*>?\s*(\d+)\s*\|\s?/, 'dòng $1: ').trim();
}
function flatten(steps, depth = 0, out = []) {
  for (const s of steps) {
    const hook = /^(Before|After) Hooks$|^Worker Cleanup$|^Fixture /.test(s.title);
    out.push({ title: s.title, subtitle: s.subtitle || '', depth, duration: s.duration, error: s.error ? stripAnsi(s.error.message || String(s.error)).split('\n').filter(Boolean).slice(0, 2).join(' ') : '',
      src: sourceLine(s), expect: /^Expect /.test(s.title) || /\bexpect(\.soft)?\(/.test(sourceLine(s)), hook, file: s.location?.file || '' });
    if (!hook && depth < 2 && s.steps?.length) flatten(s.steps, depth + 1, out);
  }
  return out;
}
const img64 = (a) => { const b = a.read(); return b ? `data:image/png;base64,${b.toString('base64')}` : null; };

const LABELS = { screenshot: 'Ảnh chụp màn hình cuối ca', 'login-expected.png': 'Ảnh chuẩn (expected)', 'login-actual.png': 'Ảnh thực tế (actual)', 'login-diff.png': 'Ảnh khác biệt (diff – vùng đỏ)' };
const KEY = /^(Expect|Navigate|Click|Fill|Press|Check|Select|Set input|Tap|GET|POST|PUT|PATCH|DELETE|Wait for event|Screenshot)/;
function compact(steps) {
  const keep = steps.filter((s) => !s.hook && (s.expect || s.error || KEY.test(s.title)));
  if (keep.length <= 12) return { shown: keep, hidden: steps.length - keep.length };
  // Giữ bước lỗi, 5 bước đầu và 5 bước cuối; phần giữa gộp thành một dòng "…"
  const pick = new Set([...keep.slice(0, 5), ...keep.slice(-5), ...keep.filter((s) => s.error)]);
  const out = []; let gap = 0, gapExp = 0;
  for (const s of keep) {
    if (!pick.has(s)) { gap++; if (s.expect) gapExp++; continue; }
    if (gap) { out.push({ title: `… ${gap} bước khác (trong đó ${gapExp} phép đối chiếu, đều đạt) – xem đủ trong index.html`, ellipsis: true, depth: 0, duration: 0 }); gap = 0; gapExp = 0; }
    out.push(s);
  }
  return { shown: out, hidden: steps.length - out.filter((s) => !s.ellipsis).length };
}
function card(t, full = true) {
  const [ink, bg, icon] = ST[t.status];
  const all = flatten(t.steps);
  const { shown: steps, hidden } = full ? { shown: all, hidden: 0 } : compact(all);
  const nExpect = all.filter((s) => s.expect).length;
  const shot = t.attachments.filter((a) => a.type === 'image/png' && a.read());
  const trace = t.attachments.find((a) => a.name === 'trace' && a.read());
  const calls = trace ? apiCallsFromTrace(trace.read()).slice(0, full || WIDE ? 6 : 4) : [];
  const right = [];
  const fig = (s) => `<figure><img src="${img64(s)}"><figcaption>${esc(LABELS[s.name] || s.name)} · ${esc(path.basename(s.path))}</figcaption></figure>`;
  const gallery = shot.length >= 2 ? `<div class="gallery">${shot.slice(0, 3).map(fig).join('')}</div>` : '';
  if (shot.length === 1) right.push(fig(shot[0]));
  const axe = t.attachments.find((a) => /axe/i.test(a.name) && a.body);
  if (axe) {
    let v = []; try { v = JSON.parse(axe.body); } catch {}
    right.push(`<div class="calls"><h4>Vi phạm WCAG do axe-core ghi nhận (${v.length} luật)</h4><table><thead><tr><th style="width:130px">Luật</th><th style="width:80px">Mức</th><th style="width:60px">Số phần tử</th><th>Mô tả</th></tr></thead><tbody>${v.map((x) => `<tr class="${/critical|serious/.test(x.impact) ? 'bad' : ''}"><td><code>${esc(x.id)}</code></td><td>${esc(x.impact)}</td><td class="num">${(x.nodes || []).length}</td><td>${esc(x.help || x.description || '')}</td></tr>`).join('')}</tbody></table></div>`);
  }
  if (calls.length) {
    right.push(`<div class="calls"><h4>Các lần gọi API ghi trong trace (${calls.length})</h4>${calls.map((c) => `
      <div class="call"><b>${esc(c.method)} ${esc(c.url)}</b> <span class="code c${String(c.status)[0]}">${esc(c.status)}</span>
      ${c.reqBody ? `<pre><i>gửi:</i> ${hl(c.reqBody.slice(0, 260))}${c.reqBody.length > 260 ? '…' : ''}</pre>` : ''}
      ${c.resBody ? `<pre><i>nhận:</i> ${hl(c.resBody.slice(0, 320))}${c.resBody.length > 320 ? '…' : ''}</pre>` : ''}</div>`).join('')}</div>`);
  }
  if (!calls.length) {
    const http = all.filter((s) => /^(GET|POST|PUT|PATCH|DELETE|HEAD)$/.test(s.title));
    if (http.length) right.push(`<div class="calls"><h4>Luồng gọi API của ca (${http.length} yêu cầu HTTP)</h4>${http.map((s) => `<div class="call"><b>${esc(s.title)}</b> <code>${esc(s.subtitle)}</code> <span class="dur">${ms(s.duration)}</span></div>`).join('')}
      <div class="note">Mã phản hồi và nội dung được đối chiếu bởi các bước expect (dòng tô xanh trong bảng bước).${trace ? '' : ' Lần chạy này không lưu trace nên không có nội dung gói tin.'}</div></div>`);
  }
  if (!right.length && !gallery) right.push(`<div class="noimg">Không có ảnh chụp hay yêu cầu HTTP được ghi cho ca này.</div>`);
  return `<div class="card" id="${esc(t.tc)}-${esc(t.project)}">
  <header style="border-color:${ink}">
    <div class="id">${esc(t.tc || '')}</div>
    <div class="ttl">${esc(t.title.replace(/^TC\d+\s*[-–]\s*/, '').replace(/\s*@SC\d+/g, ''))}
      <div class="sub">${esc(t.sc || '')} ${esc(SC_NAMES[t.sc] || '')} · dự án <b>${esc(t.project)}</b> · ${esc(t.file)}:${esc(t.line)} · thời gian ${ms(t.duration)}</div></div>
    <div class="badge" style="color:${ink};background:${bg};border-color:${ink}">${icon} ${t.status}</div>
  </header>
  <div class="run">${esc(label)} · bắt đầu ca: ${new Date(t.startTime).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</div>
  <div class="body"><div class="left">
    ${t.actual ? `<div class="actual"><b>Kết quả thực tế (ghi bởi actual()):</b> ${esc(t.actual)}</div>` : ''}
    ${t.errors ? `<div class="err"><b>Lỗi (kết quả thực tế khác mong đợi):</b><pre>${esc(errShort(t.errors))}</pre></div>` : ''}
    <table><thead><tr><th>#</th><th>Bước Playwright đã thực thi (${all.length} bước, ${nExpect} phép đối chiếu expect${hidden ? `; hiển thị ${steps.length} bước chính` : ''})</th><th style="width:70px">Thời gian</th><th style="width:18px"></th></tr></thead><tbody>
    ${steps.map((s, i) => s.ellipsis ? `<tr class="hook"><td></td><td><i>${esc(s.title)}</i></td><td></td><td></td></tr>` : `<tr class="${s.expect ? 'exp' : ''}${s.hook ? ' hook' : ''}${s.error ? ' bad' : ''}">
      <td>${all.indexOf(s) + 1}</td><td style="padding-left:${6 + s.depth * 16}px"><b>${esc(s.title)}</b>${s.subtitle ? ` <span class="subt">${esc(s.subtitle.slice(0, 90))}</span>` : ''}
      ${s.src ? `<div class="src">${esc(s.src.slice(0, 140))}</div>` : ''}${s.error ? `<div class="serr">${esc(s.error.slice(0, 200))}</div>` : ''}</td>
      <td class="num">${ms(s.duration)}</td><td class="ok">${s.error ? '✕' : '✓'}</td></tr>`).join('')}
    </tbody></table>
  </div><div class="right">${right.join('')}</div></div>
  ${gallery}
  <footer>Nguồn dữ liệu: ${esc(SOURCE)} · sinh tự động bởi scripts/minh-chung.mjs – chạy lại bộ kiểm thử sẽ sinh lại đúng thẻ này từ kết quả mới</footer>
</div>`;
}

const CSS = `body{margin:0;background:#fff;font-family:"Segoe UI","Noto Sans",Arial,sans-serif;color:#1d1d1f}
.card{width:1240px;margin:0;padding:18px 22px 12px;box-sizing:border-box;background:#fff}
header{display:flex;gap:16px;align-items:center;border-left:8px solid;padding:4px 0 4px 14px}
.id{font:700 30px/1 Consolas,monospace;color:#1f4e79}.ttl{flex:1;font-size:21px;font-weight:600}
.sub{font-size:13px;font-weight:400;color:#555;margin-top:4px}.badge{font-size:20px;font-weight:700;padding:6px 16px;border:2px solid;border-radius:8px}
.run{font-size:13px;color:#555;margin:6px 0 10px 22px}.body{display:flex;gap:18px}.left{flex:1.25;min-width:0}.right{flex:1;min-width:0}
.actual{background:#eef5fc;border-left:4px solid #257de0;padding:8px 10px;font-size:14px;margin-bottom:8px}
.err{background:#fde7e6;border-left:4px solid #b3261e;padding:6px 10px;font-size:13px;margin-bottom:8px}.err pre{white-space:pre-wrap;margin:4px 0;font-size:12px}
table{border-collapse:collapse;width:100%;font-size:13px;table-layout:fixed}td:first-child,th:first-child{width:28px}th{background:#1f4e79;color:#fff;text-align:left;padding:5px 6px;font-weight:600}
td{border-bottom:1px solid #e3e3e3;padding:4px 6px;vertical-align:top}tr.exp td{background:#f1f7ff}tr.hook td{color:#888}tr.bad td{background:#fde7e6}
.subt{color:#666;font-family:Consolas,monospace;font-size:11.5px}.src{font-family:Consolas,monospace;font-size:11.5px;color:#0b5394;margin-top:2px;overflow-wrap:anywhere}td{overflow-wrap:anywhere}
.serr{color:#b3261e;font-size:12px}.num{white-space:nowrap;text-align:right;color:#444}.ok{text-align:center;font-weight:700;color:#0a7d1e}tr.bad .ok{color:#b3261e}
figure{margin:0 0 10px;border:1px solid #ccc}figure img{width:100%;display:block}figcaption{font-size:11.5px;color:#555;padding:3px 6px;background:#f6f6f6}
.calls h4{margin:0 0 6px;font-size:14px}.call{border:1px solid #ddd;border-radius:6px;padding:6px 8px;margin-bottom:6px;font-size:12.5px}
.call pre{white-space:pre-wrap;word-break:break-all;margin:3px 0 0;font-size:11px;background:#f7f7f7;padding:3px 5px}
.code{font-weight:700;padding:1px 6px;border-radius:4px}.c2{background:#e3f5e6;color:#0a7d1e}.c4,.c5{background:#fde7e6;color:#b3261e}
.dur{color:#666;float:right}.note{font-size:12px;color:#555;margin-top:6px}code{font-family:Consolas,monospace;font-size:12px}mark{background:#fff2a8;padding:0 1px}.gallery{display:flex;gap:10px;margin-top:10px}.gallery figure{flex:1}.noimg{border:1px dashed #bbb;padding:30px 14px;color:#666;font-size:14px;text-align:center}
footer{font-size:11px;color:#888;margin-top:10px;border-top:1px solid #eee;padding-top:5px}`;
// Bố cục in: 1 cột, rộng 860 px, chữ lớn hơn – khi chèn rộng 16 cm vào Word chữ thân vào khoảng 7–8 pt
const PRINT_CSS = `.card{width:860px;padding:14px 16px 10px}.body{flex-direction:column;gap:10px}
.ttl{font-size:22px}.sub,.run{font-size:14px}.actual{font-size:15px}.err{font-size:14px}.err pre{font-size:13px}
table{font-size:14px}.subt,.src{font-size:12.5px}.serr{font-size:13px}.calls h4{font-size:15px}.call{font-size:13.5px}
.call pre{font-size:12.5px}code{font-size:13px}figcaption{font-size:12.5px}footer{font-size:12px}.note{font-size:13px}
.right figure{max-width:560px;margin:0 auto 10px}.right figure img{max-height:420px;object-fit:contain;object-position:top}
.calls table th:first-child{width:150px}`;

let list = tests.filter((t) => t.tc && t.project !== 'setup');
if (ONLY.length) list = list.filter((t) => ONLY.includes(t.tc));
if (PROJECT) list = list.filter((t) => t.project === PROJECT);
list.sort((a, b) => Number(a.tc.slice(2)) - Number(b.tc.slice(2)) || a.project.localeCompare(b.project));
// TC68 (10 bộ dữ liệu) và TC55–TC59 có nhiều lần thực thi cùng mã: đánh số để không ghi đè
const seen = {};
for (const t of list) { const k = t.project ? `${t.tc}-${t.project}` : t.tc; seen[k] = (seen[k] || 0) + 1; t.key = seen[k] > 1 ? `${k}-${seen[k]}` : k; }
for (const t of list) if (seen[t.project ? `${t.tc}-${t.project}` : t.tc] > 1 && !t.key.match(/-\d+$/)) t.key = `${t.key}-1`;

fs.mkdirSync(OUT, { recursive: true });
const page = `<!doctype html><meta charset="utf-8"><title>Minh chứng – ${esc(label)}</title><style>${CSS}
.card{border-bottom:3px solid #1f4e79;margin-bottom:24px}</style>
<h1 style="font:600 22px sans-serif;margin:16px 22px">Thẻ minh chứng từng ca – ${esc(label)} (${list.length} lần thực thi)</h1>${list.map((t) => card(t, true)).join('\n')}`;
fs.writeFileSync(path.join(OUT, 'index.html'), page);

const { chromium } = await import('@playwright/test');
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ channel: 'chrome' }); }
const pg = await browser.newPage({ viewport: { width: WIDE ? 1240 : 860, height: 900 }, deviceScaleFactor: WIDE ? 1.5 : 2 });
const manifest = [];
for (const t of list) {
  await pg.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}${WIDE ? '' : PRINT_CSS}</style>${card(t, FULL)}`, { waitUntil: 'load' });
  const file = `${t.key}.png`;
  await pg.locator('.card').screenshot({ path: path.join(OUT, file) });
  manifest.push({ tc: t.tc, project: t.project, status: t.status, duration: t.duration, png: file, title: t.title, actual: t.actual });
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ label, report: path.resolve(REPORT), startTime: meta.startTime, stats: meta.stats, cards: manifest }, null, 2));
console.log(`Đã sinh ${manifest.length} thẻ minh chứng vào ${OUT}/ (xem ${OUT}/index.html)`);
