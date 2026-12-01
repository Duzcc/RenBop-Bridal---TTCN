import { test } from '@playwright/test';

/**
 * Cải tiến v2: ghi lại giá trị thực tế quan sát được vào báo cáo (annotation "actual").
 * Mỗi lần gọi thêm một dòng; script summary.mjs và báo cáo HTML hiển thị các dòng này
 * cạnh kết quả Pass/Fail, giúp đối chiếu kết quả thực tế với kết quả mong đợi.
 */
export function actual(text: string) {
  test.info().annotations.push({ type: 'actual', description: text });
}
