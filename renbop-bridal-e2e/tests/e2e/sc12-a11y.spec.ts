import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { actual } from '../../fixtures/actual';

/**
 * SC12 – Khả năng truy cập (BR17): trang không có vi phạm WCAG 2.1 mức A/AA ở mức độ nghiêm trọng (critical) hoặc cao (serious),
 * đo bằng axe-core. Vi phạm mức trung bình/thấp được ghi lại nhưng không làm ca Fail.
 */
const PAGES = [
  ['TC55', 'Trang đăng nhập', '/login'],
  ['TC56', 'Trang đăng ký', '/register'],
  ['TC57', 'Trang chủ', '/'],
  ['TC58', 'Trang danh sách sản phẩm', '/collections/all'],
  ['TC59', 'Trang giỏ hàng', '/cart'],
] as const;

test.describe('SC12 - Khả năng truy cập (WCAG 2.1 AA) @SC12', () => {
  for (const [id, name, path] of PAGES) {
    test(`${id} - ${name} không có vi phạm truy cập nghiêm trọng`, async ({ page }, info) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      // KB-04: các khối có hiệu ứng "hiện dần khi cuộn tới" có opacity 0 cho tới khi vào màn hình, axe-core bỏ qua
      // phần tử vô hình → cuộn qua toàn trang để mọi khối hiện ra rồi mới quét (trước đây TC57 bỏ sót BUG-15).
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 300) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      // KB-06: thanh menu đổi nền tối ↔ trong suốt (transition 300–500 ms) khi về đầu trang; trước đây chờ cố định 800 ms
      // đôi khi axe quét đúng lúc chữ còn màu "đã cuộn" (#eddec0) mà nền đã sáng → báo sai color-contrast 1.2:1 (TC58, ~1/10 lần).
      // Nay chờ tới khi trang đã ở đầu và không còn hiệu ứng CSS/Web Animation nào đang chạy rồi mới quét.
      await page.waitForFunction(() => window.scrollY === 0);
      await page.waitForFunction(
        () => document.getAnimations().every((a) => a.playState !== 'running' || (a.effect?.getComputedTiming().iterations ?? 1) === Infinity),
        null,
        { timeout: 5000, polling: 100 },
      );
      await page.waitForTimeout(200);
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const blocking = result.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      const summary = result.violations.map((v) => `${v.id} [${v.impact}] ×${v.nodes.length}`);
      await info.attach('axe-violations.json', { body: JSON.stringify(result.violations, null, 2), contentType: 'application/json' });
      actual(`${path}: ${result.violations.length} loại vi phạm (${blocking.length} nghiêm trọng/cao): ${summary.join('; ') || 'không có'}`);
      expect(blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} phần tử)`)).toEqual([]);
    });
  }
});
