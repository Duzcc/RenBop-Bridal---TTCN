import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly quantity: Locator;
  readonly increase: Locator;
  readonly subtotal: Locator;
  readonly total: Locator;

  constructor(private page: Page) {
    // Ô số lượng nằm giữa nút giảm và nút tăng
    this.quantity = page.locator('div.w-8.h-8.border-x').first();
    this.increase = this.quantity.locator('xpath=following-sibling::button[1]');
    this.subtotal = page.getByText('Tạm tính', { exact: true }).locator('xpath=following-sibling::span[1]');
    this.total = page.getByText('Tổng tiền', { exact: true }).locator('xpath=following-sibling::*[1]');
  }

  async goto() {
    await this.page.goto('/cart');
  }

  /** Số trên biểu tượng giỏ hàng ở header. */
  badge() {
    return this.page.locator('header a[href="/cart"] span').first();
  }
}
