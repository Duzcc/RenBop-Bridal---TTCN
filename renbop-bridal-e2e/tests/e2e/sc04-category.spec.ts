import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE } from '../../fixtures/env';
import { CategoriesPage } from '../../pages/admin/CategoriesPage';
import { api, json, uniq } from '../../fixtures/api';

/** SC04 – Quản lý danh mục sản phẩm (giao diện quản trị) */
test.describe.configure({ mode: 'serial' });
test.use({ storageState: STORAGE.admin });

const name = `Váy đuôi cá ${uniq('CAT')}`;
const newName = `${name} (sửa)`;
let categoryId: number;

async function categories() {
  const c = await api();
  return (await json(await c.get('/api/categories'))).data as any[];
}

test.describe('SC04 - Quản lý danh mục @SC04', () => {
  test('TC20 - Thêm danh mục hợp lệ', async ({ page }) => {
    const cp = new CategoriesPage(page);
    await cp.goto();
    await cp.addButton.click();
    await cp.nameInput.fill(name);
    await cp.descInput.fill('Danh mục tạo bởi kiểm thử tự động');
    await page.getByRole('button', { name: 'Tạo Danh Mục' }).click();

    await expect(page.getByText('✅ Tạo danh mục thành công')).toBeVisible();
    await expect(cp.card(name)).toBeVisible();
    const found = (await categories()).find((c) => c.name === name);
    expect(found, 'Danh mục phải có trong GET /api/categories').toBeTruthy();
    expect(found.slug).toBeTruthy();
    categoryId = found.id;
    actual(`Thông báo "✅ Tạo danh mục thành công"; API: id=${found.id}, slug="${found.slug}"`);
  });

  test('TC23 - Sửa tên danh mục', async ({ page }) => {
    const cp = new CategoriesPage(page);
    await cp.goto();
    await cp.clickOnCard(name, 'Chỉnh sửa');
    await cp.nameInput.fill(newName);
    await page.getByRole('button', { name: 'Cập Nhật' }).click();

    await expect(page.getByText('✅ Đã cập nhật danh mục')).toBeVisible();
    await expect(cp.card(newName)).toBeVisible();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
    const found = (await categories()).find((c) => c.id === categoryId);
    expect(found.name).toBe(newName);
    actual(`Thông báo "✅ Đã cập nhật danh mục"; API id=${categoryId} có tên mới`);
  });

  test('TC24 - Xoá danh mục', async ({ page }) => {
    const cp = new CategoriesPage(page);
    await cp.goto();
    await cp.clickOnCard(newName, 'Xóa');

    await expect(page.getByText('✅ Đã xóa danh mục')).toBeVisible();
    await expect(page.getByText(newName, { exact: true })).toHaveCount(0);
    expect((await categories()).find((c) => c.id === categoryId)).toBeUndefined();
    actual(`Thông báo "✅ Đã xóa danh mục"; GET /api/categories không còn id=${categoryId}`);
  });
});
