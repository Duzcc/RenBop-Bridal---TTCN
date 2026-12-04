// Sinh Allure Report từ allure-results/, giữ lịch sử xu hướng giữa các lần chạy.
//   node scripts/allure-report.mjs          → allure-report/ (mở bằng: npm run allure:open)
//   node scripts/allure-report.mjs --single → thêm allure-report-single/index.html (một tệp, gửi kèm minh chứng)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const allure = process.platform === 'win32' ? 'node_modules\\.bin\\allure.cmd' : 'node_modules/.bin/allure';
if (!fs.existsSync('allure-results') || !fs.readdirSync('allure-results').some((f) => f.endsWith('-result.json'))) {
  console.error('Chưa có allure-results/. Hãy chạy bộ test trước (npm test, npm run test:fast, npm run test:chrome...).');
  process.exit(1);
}
// Lịch sử: chép allure-report/history của lần sinh trước vào allure-results/ để có biểu đồ xu hướng
if (fs.existsSync('allure-report/history')) fs.cpSync('allure-report/history', 'allure-results/history', { recursive: true });
const t0 = Date.now();
execFileSync(allure, ['generate', 'allure-results', '--clean', '-o', 'allure-report', '--name', 'Renbop Bridal – Kiểm thử tự động'], { stdio: 'inherit' });
console.log(`Đã sinh allure-report/ trong ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (process.argv.includes('--single')) {
  execFileSync(allure, ['generate', 'allure-results', '--clean', '--single-file', '-o', 'allure-report-single', '--name', 'Renbop Bridal – Kiểm thử tự động'], { stdio: 'inherit' });
  console.log('Đã sinh allure-report-single/index.html (một tệp, mở trực tiếp bằng trình duyệt)');
}
