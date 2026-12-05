import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Reporter, FullResult } from '@playwright/test/reporter';

/**
 * Sau MỖI lần chạy bộ kiểm thử, tự sinh hình minh chứng từ chính kết quả vừa chạy (đặt cuối danh sách reporter
 * trong playwright.config.ts để báo cáo HTML và results.json đã được ghi xong):
 *  1. Lưu bản sao results.json vào results/lich-su/ (dữ liệu cho biểu đồ xu hướng).
 *  2. results/hinh/bieu-do/   – bảng, biểu đồ tổng hợp của lần chạy (scripts/dashboard.mjs).
 *  3. results/hinh/minh-chung/ – thẻ minh chứng từng ca: các bước, phép đối chiếu, ảnh chụp, lời gọi API (scripts/minh-chung.mjs).
 *  4. results/hinh/xu-huong/  – xu hướng Pass/Fail, ma trận trạng thái, thời gian qua các lần chạy (scripts/xu-huong.mjs).
 * Tắt bằng biến môi trường SINH_HINH=0.
 */
export default class SinhHinh implements Reporter {
  private ran = 0;
  printsToStdio() { return false; }
  onTestEnd() { this.ran++; }

  async onEnd(_result: FullResult) {
    if (process.env.SINH_HINH === '0' || this.ran === 0) return; // --list hoặc không có test nào chạy
    const root = path.resolve(__dirname, '..');
    const res = path.join(root, 'results', 'results.json');
    if (fs.existsSync(res)) {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      fs.mkdirSync(path.join(root, 'results', 'lich-su'), { recursive: true });
      fs.copyFileSync(res, path.join(root, 'results', 'lich-su', `${stamp}.json`));
    }
    fs.rmSync(path.join(root, 'results', 'hinh', 'minh-chung'), { recursive: true, force: true });
    const run = (args: string[]) => {
      const r = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
      if (r.status !== 0) console.warn(`[sinh-hinh] ${args[0]} kết thúc với mã ${r.status} – bộ kiểm thử không bị ảnh hưởng`);
    };
    console.log('\n[sinh-hinh] Sinh hình minh chứng từ kết quả vừa chạy…');
    if (fs.existsSync(res)) run(['scripts/dashboard.mjs', '--png', '--out', 'results/hinh/dashboard.html', '--png-dir', 'results/hinh/bieu-do']);
    if (fs.existsSync(path.join(root, 'playwright-report', 'index.html'))) run(['scripts/minh-chung.mjs']);
    run(['scripts/xu-huong.mjs']);
    console.log('[sinh-hinh] Xong: results/hinh/ (bieu-do, minh-chung, xu-huong)');
  }
}
