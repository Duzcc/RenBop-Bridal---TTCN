import { Page, Locator } from '@playwright/test';

export class ProductsPage {
  readonly addButton: Locator;
  readonly search: Locator;
  readonly rows: Locator;
  readonly nameInput: Locator;
  readonly basePriceInput: Locator;
  readonly salePriceInput: Locator;
  readonly categorySelect: Locator;

  constructor(private page: Page) {
    this.addButton = page.getByRole('button', { name: 'Thêm Mới' });
    this.search = page.getByPlaceholder('Tìm tên sản phẩm, danh mục...');
    this.rows = page.locator('tbody tr').filter({ has: page.locator('img') });
    const field = (label: string) =>
      page.locator('div.space-y-2').filter({ has: page.getByText(label, { exact: true }) });
    this.nameInput = field('Tên Sản Phẩm *').locator('input');
    this.basePriceInput = field('Giá Niêm Yết (₫) *').locator('input');
    this.salePriceInput = field('Giá Khuyến Mãi (₫)').locator('input');
    this.categorySelect = field('Danh Mục').locator('select');
    page.on('dialog', (d) => d.accept()); // xác nhận hộp thoại "Bạn có chắc muốn xóa ...?"
  }

  async goto() {
    await this.page.goto('/admin/products');
    await this.search.waitFor();
    await this.page.locator('tbody .animate-spin').waitFor({ state: 'detached' }).catch(() => {});
  }

  row(name: string) {
    return this.rows.filter({ hasText: name });
  }
}
