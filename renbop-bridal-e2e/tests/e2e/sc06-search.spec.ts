import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import { STORAGE } from '../../fixtures/env';
import { ProductsPage } from '../../pages/admin/ProductsPage';
import { api, json } from '../../fixtures/api';

/** SC06 – Tìm kiếm và lọc sản phẩm */
test.describe('SC06 - Tìm kiếm và lọc @SC06', () => {
  test.describe('Trang quản trị', () => {
    test.use({ storageState: STORAGE.admin });

    test('TC29 - Tìm kiếm sản phẩm theo từ khoá có kết quả', async ({ page }) => {
      const pp = new ProductsPage(page);
      await pp.goto();
      await pp.search.fill('vest');
      await expect(pp.rows.first()).toBeVisible();
      const texts = await pp.rows.allInnerTexts();
      expect(texts.length).toBeGreaterThan(0);
      for (const t of texts) expect(t.toLowerCase(), `Dòng "${t.split('\n')[0]}" không chứa từ khoá`).toContain('vest');
      actual(`${texts.length} dòng kết quả, tất cả chứa "vest"`);
    });

    test('TC30 - Tìm kiếm không có kết quả', async ({ page }) => {
      const pp = new ProductsPage(page);
      await pp.goto();
      await pp.search.fill('zzz-khong-ton-tai-123');
      await expect(page.getByText('Không tìm thấy sản phẩm nào')).toBeVisible();
      await expect(pp.rows).toHaveCount(0);
      actual('Hiện "Không tìm thấy sản phẩm nào"; 0 dòng');
    });
  });

  test('TC31 - Lọc sản phẩm theo danh mục ở trang bộ sưu tập', async ({ page }) => {
    const c = await api();
    const cats = (await json(await c.get('/api/categories'))).data as any[];
    const special = ['vay-cuoi', 'ao-cuoi', 'ao-dai', 'all'];
    const cat = cats.find((x) => (x.productCount ?? 0) > 0 && !special.includes(x.slug) && !/\d+-\d+tr/.test(x.slug));
    expect(cat, 'Cần ít nhất một danh mục có sản phẩm').toBeTruthy();
    const apiProducts = (await json(await c.get(`/api/products?categorySlug=${cat.slug}&size=200`))).data.content as any[];

    await page.goto(`/collections/${cat.slug}`);
    const counter = page.getByText(/Tìm thấy \d+ tuyệt tác/);
    await expect(counter).toBeVisible({ timeout: 15_000 });
    const n = Number((await counter.innerText()).match(/\d+/)![0]);
    const hrefs = await page.locator('div.gap-y-16 a[href^="/products/"]').evaluateAll((as) =>
      [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute('href')))]);
    const ids = hrefs.map((h) => Number(h!.split('/').pop()));

    expect(n).toBe(ids.length);
    expect(n).toBe(apiProducts.length);
    const allowed = new Set(apiProducts.map((p) => p.id));
    for (const id of ids) expect(allowed.has(id), `Sản phẩm ${id} không thuộc danh mục ${cat.slug}`).toBe(true);
    actual(`Danh mục "${cat.slug}": "Tìm thấy ${n} tuyệt tác"; ${ids.length} thẻ; API ${apiProducts.length} sản phẩm`);
  });
});
