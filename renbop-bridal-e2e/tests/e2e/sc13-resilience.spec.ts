import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { ACCOUNTS, STORAGE } from '../../fixtures/env';
import { LoginPage } from '../../pages/LoginPage';
import { findProductInStock, paceAuthCalls } from '../../fixtures/api';
import { query } from '../../fixtures/db';

/** SC13 – Xử lý lỗi mạng và lỗi API (BR18): giả lập lỗi bằng page.route(), giao diện phải báo lỗi rõ ràng và không làm mất dữ liệu */
test.describe('SC13 - Xử lý lỗi mạng, lỗi API @SC13', () => {
  test('TC60 - API danh sách sản phẩm trả lỗi 500', async ({ page }) => {
    await page.route('**/api/products?**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Internal Server Error' }) }));
    await page.goto('/collections/all');
    await page.waitForLoadState('networkidle');
    const errorMsg = page.getByText(/không thể tải|lỗi tải|đã xảy ra lỗi|thử lại/i).first();
    const emptyMsg = page.getByText('Không tìm thấy kết quả');
    const hasError = await errorMsg.isVisible();
    const showsEmpty = await emptyMsg.isVisible();
    actual(`API /api/products trả 500 → thông báo lỗi tải dữ liệu: ${hasError ? 'có' : 'không'}; trang hiển thị "Không tìm thấy kết quả": ${showsEmpty ? 'có' : 'không'}`);
    expect(hasError, 'Phải có thông báo lỗi tải dữ liệu / nút thử lại').toBe(true);
    expect(showsEmpty, 'Không được trình bày lỗi máy chủ như danh sách rỗng').toBe(false);
  });

  test('TC61 - API đăng nhập phản hồi chậm 3 giây', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await page.route('**/api/auth/login', async (r) => { await new Promise((ok) => setTimeout(ok, 3000)); await r.continue(); });
    await login.fill(ACCOUNTS.customer.email, ACCOUNTS.customer.password);
    await paceAuthCalls();
    let calls = 0;
    page.on('request', (rq) => { if (rq.url().endsWith('/api/auth/login') && rq.method() === 'POST') calls++; });
    const wait = page.waitForResponse((r) => r.url().endsWith('/api/auth/login'), { timeout: 20_000 });
    await login.submit.click();
    await expect(login.submit, 'Trong lúc chờ, nút đăng nhập phải bị vô hiệu hoá').toBeDisabled({ timeout: 1000 });
    await login.submit.click({ force: true, trial: false }).catch(() => {});
    const res = await wait;
    await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 });
    actual(`Phản hồi chậm 3 s: nút bị vô hiệu hoá trong lúc chờ; số request đăng nhập gửi đi = ${calls}; kết quả HTTP ${res.status()}, chuyển tới ${new URL(page.url()).pathname}`);
    expect(calls, 'Bấm lần hai khi đang chờ không được gửi thêm request').toBe(1);
  });

  test('TC62 - Mất kết nối khi gửi đơn hàng', async ({ browser }) => {
    const context = await browser.newContext({ storageState: STORAGE.customer });
    const page = await context.newPage();
    const stock = await findProductInStock(1);
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('cartItems'));
    await page.goto(`/products/${stock.product.id}`);
    await page.getByRole('button', { name: 'Mua Đứt' }).click();
    await page.getByRole('button', { name: stock.size, exact: true }).click();
    await page.locator('#add-to-cart-btn').click();
    const cartBefore = await page.evaluate(() => localStorage.getItem('cartItems'));
    const ordersBefore = Number((await query('SELECT COUNT(*) n FROM orders'))[0].n);

    await page.goto('/checkout');
    await page.getByPlaceholder('Địa chỉ email *').fill(ACCOUNTS.customer.email);
    await page.getByPlaceholder('Họ *').fill('Nguyễn Thị');
    await page.getByPlaceholder('Tên *').fill('Kiểm Thử');
    await page.getByPlaceholder('Địa chỉ *').fill('12 Chùa Bộc, Đống Đa');
    await page.getByPlaceholder('Thành phố / Tỉnh *').fill('Hà Nội');
    await page.getByPlaceholder('Số điện thoại *').fill('0912345678');
    await page.route('**/api/orders', (r) => (r.request().method() === 'POST' ? r.abort('internetdisconnected') : r.continue()));
    // Người dùng bấm "Tiếp Theo"; không thấy phản hồi nên bấm thêm lần nữa
    const submit = page.getByRole('button', { name: /Tiếp Theo/ });
    await submit.click();
    await page.waitForTimeout(2000);
    if (await submit.isEnabled()) await submit.click();
    await page.waitForTimeout(2000);
    const msg = page.getByText(/kết nối|mạng|lưu cục bộ|thử lại|lỗi khi tạo đơn/i).first();
    const shown = await msg.isVisible();
    const text = shown ? (await msg.innerText()).trim() : '';
    const cartAfter = await page.evaluate(() => localStorage.getItem('cartItems'));
    // Mạng trở lại: trình duyệt phát sự kiện "online", ứng dụng gửi lại các yêu cầu đã xếp hàng
    await page.unroute('**/api/orders');
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await page.waitForTimeout(4000);
    const ordersAfter = Number((await query('SELECT COUNT(*) n FROM orders'))[0].n);
    actual(`POST /api/orders bị ngắt mạng, người dùng bấm 2 lần → thông báo cho người dùng: ${shown ? `"${text}"` : 'không có'}; giỏ hàng ${cartAfter === cartBefore ? 'giữ nguyên' : 'bị thay đổi'}; khi có mạng lại, số đơn mới trong CSDL: ${ordersAfter - ordersBefore}`);
    expect(shown, 'Phải thông báo cho người dùng biết đơn chưa gửi được').toBe(true);
    expect(cartAfter).toBe(cartBefore);
    expect(ordersAfter - ordersBefore, 'Không được tạo đơn trùng khi gửi lại').toBeLessThanOrEqual(1);
    await context.close();
  });
});
