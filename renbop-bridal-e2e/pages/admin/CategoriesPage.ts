import { Page, Locator } from '@playwright/test';

export class CategoriesPage {
  readonly addButton: Locator;
  readonly nameInput: Locator;
  readonly descInput: Locator;

  constructor(private page: Page) {
    this.addButton = page.getByRole('button', { name: 'Thêm Danh Mục' }).first();
    this.nameInput = page.getByPlaceholder('VD: Váy Cưới Dài, Đầm Dạ Hội...');
    this.descInput = page.getByPlaceholder('Mô tả ngắn về danh mục sản phẩm...');
    page.on('dialog', (d) => d.accept()); // xác nhận hộp thoại "Xóa danh mục ...?"
  }

  async goto() {
    await this.page.goto('/admin/categories');
    await this.addButton.waitFor();
  }

  /** Thẻ danh mục có đúng tên `name`. */
  card(name: string) {
    return this.page
      .locator('div.group')
      .filter({ has: this.page.getByText(name, { exact: true }) })
      .filter({ has: this.page.getByRole('button', { name: 'Chỉnh sửa' }) })
      .last();
  }

  async clickOnCard(name: string, action: 'Chỉnh sửa' | 'Xóa') {
    const card = this.card(name);
    await card.hover();
    await card.getByRole('button', { name: action }).click();
  }
}
