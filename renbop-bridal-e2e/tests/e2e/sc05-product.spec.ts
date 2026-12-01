import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE } from '../../fixtures/env';
import { ProductsPage } from '../../pages/admin/ProductsPage';
import { api, json, uniq, digits } from '../../fixtures/api';

/** SC05 – Quản lý sản phẩm (giao diện quản trị) */
test.describe.configure({ mode: 'serial' });
test.use({ storageState: STORAGE.admin });

const name = `Váy cưới Ren Pháp ${uniq('PRD')}`;
let productId: number;
let categoryId: number;

async function findByName(n: string) {
  const c = await api();
  const res = await c.get(`/api/products?keyword=${encodeURIComponent(n)}&size=5`);
  return ((await json(res)).data.content as any[]).find((p) => p.name === n);
}

test.describe('SC05 - Quản lý sản phẩm @SC05', () => {
  test('TC25 - Thêm sản phẩm mới hợp lệ', async ({ page }) => {
    const pp = new ProductsPage(page);
    await pp.goto();
    await pp.addButton.click();
    await pp.nameInput.fill(name);
    await pp.basePriceInput.fill('15000000');
    await pp.salePriceInput.fill('12500000');
    await pp.categorySelect.selectOption({ index: 1 });
    categoryId = Number(await pp.categorySelect.inputValue());
    await page.getByRole('button', { name: 'Tạo Sản Phẩm Mới' }).click();

    await expect(page.getByText('✅ Đã thêm sản phẩm mới')).toBeVisible();
    await pp.search.fill(name);
    await expect(pp.row(name)).toHaveCount(1);
    const p = await findByName(name);
    expect(p, 'Sản phẩm phải có trong API').toBeTruthy();
    expect(Number(p.basePrice)).toBe(15000000);
    expect(Number(p.salePrice)).toBe(12500000);
    expect(p.category?.id).toBe(categoryId);
    productId = p.id;
    actual(`Thông báo "✅ Đã thêm sản phẩm mới"; API id=${p.id}: basePrice=${Number(p.basePrice)}, salePrice=${Number(p.salePrice)}, categoryId=${p.category?.id}`);
  });

  test('TC27 - Cập nhật giá khuyến mãi của sản phẩm', async ({ page }) => {
    const pp = new ProductsPage(page);
    await pp.goto();
    await pp.search.fill(name);
    await pp.row(name).getByTitle('Sửa').click();
    await pp.salePriceInput.fill('11900000');
    await page.getByRole('button', { name: 'Cập Nhật Sản Phẩm' }).click();

    await expect(page.getByText('✅ Đã cập nhật sản phẩm')).toBeVisible();
    const c = await api();
    const p = (await json(await c.get(`/api/products/${productId}`))).data;
    expect(Number(p.salePrice)).toBe(11900000);
    await page.goto(`/products/${productId}`);
    await expect(page.getByText(/11\.900\.000\s*₫/).first()).toBeVisible();
    expect(digits(await page.getByText(/11\.900\.000\s*₫/).first().innerText())).toBe('11900000');
    actual(`API salePrice=${Number(p.salePrice)}; trang /products/${productId} hiển thị "${(await page.getByText(/11\.900\.000\s*₫/).first().innerText()).trim()}"`);
  });

  test('TC28 - Xoá sản phẩm', async ({ page }) => {
    const pp = new ProductsPage(page);
    await pp.goto();
    await pp.search.fill(name);
    await pp.row(name).getByTitle('Xóa').click();

    await expect(page.getByText('✅ Đã xóa sản phẩm')).toBeVisible();
    await expect(pp.row(name)).toHaveCount(0);
    const c = await api();
    const after = (await c.get(`/api/products/${productId}`)).status();
    expect(after).toBe(404);
    actual(`Thông báo "✅ Đã xóa sản phẩm"; GET /api/products/${productId} → HTTP ${after}`);
  });
});
