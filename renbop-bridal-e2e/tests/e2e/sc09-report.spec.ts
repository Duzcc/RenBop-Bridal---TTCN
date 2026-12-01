import { test, expect } from '@playwright/test';
import { actual } from '../../fixtures/actual';
import fs from 'fs';
import { STORAGE } from '../../fixtures/env';
import { api, json, tokenOf, digits } from '../../fixtures/api';

/** SC09 – Báo cáo tổng quan và xuất báo cáo */
test.describe('SC09 - Báo cáo @SC09', () => {
  test.use({ storageState: STORAGE.admin });

  const cardValue = (page: any, label: string) =>
    page.getByText(label, { exact: true }).locator('xpath=following-sibling::p[1]');

  test('TC38 - Số liệu dashboard khớp dữ liệu API', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page.locator('#btn-export-pdf')).toBeVisible();
    const revenueUi = digits(await cardValue(page, 'Tổng doanh thu').innerText());
    const usersUi = digits(await cardValue(page, 'Tổng khách hàng').innerText());

    const c = await api(await tokenOf('admin'));
    const stats = (await json(await c.get('/api/admin/dashboard'))).data;
    expect(revenueUi).toBe(digits(Math.round(Number(stats.totalRevenue))));
    expect(usersUi).toBe(digits(stats.totalUsers));
    actual(`Tổng doanh thu UI ${revenueUi} = API ${Math.round(Number(stats.totalRevenue))}; tổng khách hàng UI ${usersUi} = API ${stats.totalUsers}`);
  });

  test('TC39 - Xuất báo cáo tổng quan ra PDF', async ({ page }, testInfo) => {
    await page.goto('/admin/dashboard');
    const btn = page.locator('#btn-export-pdf');
    await expect(btn).toHaveText(/Xuất Báo Cáo/);
    // Ghi lại mọi trạng thái của nút trong lúc xuất (trạng thái "Đang xuất..." có thể rất ngắn)
    await btn.evaluate((el) => {
      (window as any).__btnStates = [];
      new MutationObserver(() => (window as any).__btnStates.push({ text: el.textContent, disabled: (el as HTMLButtonElement).disabled }))
        .observe(el, { attributes: true, childList: true, subtree: true, characterData: true });
    });
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    await btn.click();
    const download = await downloadPromise;
    const states: { text: string; disabled: boolean }[] = await page.evaluate(() => (window as any).__btnStates);
    expect(states.some((s) => /Đang xuất/.test(s.text) && s.disabled), 'Nút phải hiển thị "Đang xuất..." và bị vô hiệu hoá khi đang xử lý').toBe(true);

    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
    const file = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(file);
    const buf = fs.readFileSync(file);
    expect(buf.length).toBeGreaterThan(0);
    expect(buf.subarray(0, 4).toString()).toBe('%PDF');
    await testInfo.attach('bao-cao.pdf', { path: file, contentType: 'application/pdf' });
    await expect(btn).toHaveText(/Xuất Báo Cáo/);
    actual(`Tệp ${download.suggestedFilename()} (${buf.length} byte), bắt đầu "%PDF"; có trạng thái "Đang xuất..." khi xử lý`);
  });
});
