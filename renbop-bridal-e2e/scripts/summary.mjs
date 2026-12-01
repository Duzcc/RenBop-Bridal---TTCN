// Đọc results/results.json (reporter JSON của Playwright) và xuất bảng kết quả theo mã TC.
// Dùng: npm run summary  → in ra màn hình và ghi results/summary.csv
import fs from 'fs';

if (!fs.existsSync('results/results.json')) {
  console.error('Chưa có kết quả (results/results.json).');
  console.error('Hãy chạy bộ test trước:  npx playwright test');
  console.error('Nếu lệnh đó báo lỗi ngay từ đầu (Backend/Frontend chưa sẵn sàng, lỗi kết nối CSDL/Redis...), hãy xử lý lỗi đó rồi chạy lại.');
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync('results/results.json', 'utf8'));
const rows = [];
const walk = (suite, file) => {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      if (t.projectName === 'setup') continue;
      const last = t.results.at(-1) ?? {};
      const m = spec.title.match(/^(TC\d+)/);
      const status = { passed: 'Pass', failed: 'Fail', timedOut: 'Fail', skipped: 'Not run', interrupted: 'Blocked' }[last.status] ?? 'Not run';
      const err = (last.error?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').find((l) => l.trim()) ?? '';
      const act = (t.annotations ?? []).filter((a) => a.type === 'actual').map((a) => a.description).join(' | ');
      rows.push({ tc: m ? m[1] : spec.title, title: spec.title, project: t.projectName, file: spec.file ?? file, status, ms: last.duration ?? 0, error: err.trim(), actual: act });
    }
  }
  for (const s of suite.suites ?? []) walk(s, s.file ?? file);
};
for (const s of data.suites) walk(s, s.file);
rows.sort((a, b) => a.tc.localeCompare(b.tc, 'en', { numeric: true }));

const count = (st) => rows.filter((r) => r.status === st).length;
const pass = count('Pass'), fail = count('Fail');
console.table(rows.map(({ tc, project, status, ms, error }) => ({ tc, project, status, 'time(s)': (ms / 1000).toFixed(1), error: error.slice(0, 80) })));
console.log(`Tổng: ${rows.length} | Pass: ${pass} | Fail: ${fail} | Blocked: ${count('Blocked')} | Not run: ${count('Not run')}`);
console.log(`Tỷ lệ đạt = Pass / (Pass + Fail) = ${pass}/${pass + fail} = ${pass + fail ? ((pass / (pass + fail)) * 100).toFixed(1) : 0}%`);
console.log(`Thời gian chạy toàn bộ: ${(data.stats.duration / 1000).toFixed(1)} giây (bắt đầu ${data.stats.startTime})`);

const q = (x) => `"${String(x).replace(/"/g, "'")}"`;
const csv = ['TC,Project,Status,Seconds,File,Actual,Error', ...rows.map((r) =>
  [r.tc, r.project, r.status, (r.ms / 1000).toFixed(1), r.file, q(r.actual), q(r.error)].join(','))].join('\n');
fs.writeFileSync('results/summary.csv', '﻿' + csv);
console.log('Đã ghi results/summary.csv');
