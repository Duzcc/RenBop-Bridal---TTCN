import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';

/**
 * SC11 – Hồi quy giao diện bằng so sánh ảnh chụp (toHaveScreenshot).
 * Ảnh chuẩn (baseline) được tạo một lần từ phiên bản đã duyệt (lệnh: npx playwright test -g @SC11 --update-snapshots),
 * lưu trong tests/e2e/sc11-visual.spec.ts-snapshots/. Các lần chạy sau so sánh từng điểm ảnh; lệch quá 1% là Fail.
 */
test.describe('SC11 - Hồi quy giao diện bằng ảnh chụp @SC11', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('TC52 - Giao diện trang đăng nhập không đổi so với ảnh chuẩn', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#login-submit').waitFor();
    // Chỉ dùng khi trình diễn (scripts/demo.sh, phần TV3): cố ý làm hỏng phông chữ toàn trang (mô phỏng lỗi tải phông) để thấy so sánh ảnh bắt được thay đổi giao diện
    if (process.env.DEMO_BREAK_UI) await page.addStyleTag({ content: '*{font-family:"Courier New",monospace !important}' });
    await expect(page).toHaveScreenshot('login.png', { fullPage: true, maxDiffPixelRatio: 0.01 });
    actual('Ảnh chụp toàn trang /login khớp ảnh chuẩn (lệch ≤ 1% điểm ảnh)');
  });

  test('TC53 - Giao diện trang đăng ký không đổi so với ảnh chuẩn', async ({ page }) => {
    await page.goto('/register');
    await page.getByRole('button', { name: /đăng ký/i }).last().waitFor();
    await expect(page).toHaveScreenshot('register.png', { fullPage: true, maxDiffPixelRatio: 0.01 });
    actual('Ảnh chụp toàn trang /register khớp ảnh chuẩn (lệch ≤ 1% điểm ảnh)');
  });

  test('TC54 - Giao diện giỏ hàng trống không đổi so với ảnh chuẩn', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('cartItems'));
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('cart-empty.png', { fullPage: true, maxDiffPixelRatio: 0.01 });
    actual('Ảnh chụp toàn trang /cart (giỏ trống) khớp ảnh chuẩn (lệch ≤ 1% điểm ảnh)');
  });
});
