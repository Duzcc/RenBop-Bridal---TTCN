import os from 'node:os';
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5173';
const API_URL = process.env.API_URL ?? 'http://localhost:8080';

// v4 – tối ưu thời gian chạy:
//  RATE_PROFILE=relaxed : bỏ giãn cách đăng nhập, loại nhóm @rate-limit (chạy riêng bằng test:rate-limit)
//  EVIDENCE=failures    : chỉ giữ trace/ảnh khi ca thất bại (mặc định giữ mọi lần chạy làm minh chứng)
//  WORKERS=n            : số tiến trình song song (mặc định 1)
const relaxed = process.env.RATE_PROFILE === 'relaxed';
const evidenceAll = process.env.EVIDENCE !== 'failures';

const crossBrowser = process.env.CROSS_BROWSER === '1'
  ? [
      { name: 'e2e-firefox', testDir: './tests/e2e', use: { ...devices['Desktop Firefox'] }, dependencies: ['setup'] },
      { name: 'e2e-webkit', testDir: './tests/e2e', use: { ...devices['Desktop Safari'] }, dependencies: ['setup'] },
    ]
  : [];

// CHROME=1: chạy nhóm E2E trên Google Chrome thật đã cài trên máy (channel 'chrome'), không phải Chromium đi kèm Playwright
const realChrome = process.env.CHROME === '1'
  ? [{ name: 'e2e-chrome', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } }, dependencies: ['setup'] }]
  : [];

export default defineConfig({
  testDir: './tests',
  globalSetup: './fixtures/global-setup.ts',
  fullyParallel: false,
  workers: Number(process.env.WORKERS ?? 1), // mặc định tuần tự: dữ liệu, Redis và giới hạn tần suất dùng chung
  grepInvert: relaxed ? /@rate-limit/ : undefined,
  retries: 0,                 // không chạy lại tự động để không che giấu lỗi
  forbidOnly: !!process.env.CI,  // trên CI: có test.only bị commit nhầm thì dừng, không âm thầm chỉ chạy 1 ca
  // NO_XFF=1: các lần gọi API xác thực bị giãn cách (tối đa 4 lần/phút) nên một test có thể chờ hơn 1 phút
  timeout: relaxed ? 60_000 : process.env.NO_XFF === '1' ? 240_000 : 90_000,
  expect: { timeout: 10_000 },
  // Ảnh chuẩn so sánh giao diện (SC11) phụ thuộc phông chữ của máy chạy, nên máy GitHub Actions có bộ ảnh
  // chuẩn riêng trong thư mục ci/ (tạo bằng workflow với tuỳ chọn "Tạo lại ảnh chuẩn", duyệt rồi mới dùng).
  ...(process.env.CI ? { snapshotPathTemplate: '{snapshotDir}/{testFileDir}/{testFileName}-snapshots/ci/{arg}{-projectName}{-snapshotSuffix}{ext}' } : {}),
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'results/junit.xml' }],
    ['json', { outputFile: 'results/results.json' }],
    // Allure Report: biểu đồ, nhóm theo kịch bản, dòng thời gian, lịch sử xu hướng (xem README mục 3.0c)
    ['allure-playwright', {
      resultsDir: 'allure-results',
      detail: true,          // ghi từng bước thao tác Playwright vào báo cáo
      suiteTitle: true,
      environmentInfo: {
        'Hệ điều hành': `${os.type()} ${os.release()} (${os.arch()})`,
        'Node.js': process.version,
        'Hệ thống cần kiểm thử': `${BASE_URL} · API ${API_URL}`,
        'Cấu hình tần suất': relaxed ? 'relaxed (ngưỡng nới, bỏ nhóm @rate-limit)' : 'production (5 đăng nhập/phút)',
        'Trình duyệt E2E': process.env.CHROME === '1' ? 'Google Chrome (channel chrome)' : process.env.CROSS_BROWSER === '1' ? 'Firefox, WebKit' : 'Chromium (Playwright)',
      },
      // Phân loại lỗi theo hướng dẫn BTL: tách lỗi môi trường (Blocked) khỏi lỗi kết quả (Fail)
      categories: [
        { name: 'Lỗi môi trường – Blocked', messageRegex: '[\\s\\S]*(tsconfig|ECANCELED|ECONNREFUSED|ERR_CONNECTION_REFUSED|Backend chưa sẵn sàng|Executable doesn.t exist)[\\s\\S]*', matchedStatuses: ['failed', 'broken'] },
        { name: 'Ảnh giao diện khác ảnh chuẩn', messageRegex: '[\\s\\S]*(Screenshot comparison failed|toHaveScreenshot)[\\s\\S]*', matchedStatuses: ['failed'] },
        { name: 'Vi phạm khả năng truy cập (axe-core)', messageRegex: '[\\s\\S]*(vi phạm|violations)[\\s\\S]*', matchedStatuses: ['failed'] },
        { name: 'Kết quả thực tế khác mong đợi – Fail', matchedStatuses: ['failed'] },
        { name: 'Lỗi bất ngờ trong kịch bản – Broken', matchedStatuses: ['broken'] },
        { name: 'Không chạy – Not run', matchedStatuses: ['skipped'] },
      ],
    }],
    // Đặt CUỐI: sau khi báo cáo HTML và results.json đã ghi xong, tự sinh biểu đồ + thẻ minh chứng (results/hinh/)
    ['./reporters/sinh-hinh.ts'],
  ],
  use: {
    baseURL: BASE_URL,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    viewport: { width: 1440, height: 900 },
    trace: evidenceAll ? 'on' : 'retain-on-failure',   // mặc định lưu trace mọi lần chạy làm minh chứng
    screenshot: evidenceAll ? 'on' : 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    // DEMO_SLOWMO=400: chạy chậm từng thao tác khi trình diễn (scripts/demo.sh)
    launchOptions: { slowMo: Number(process.env.DEMO_SLOWMO || 0) },
    // KB-03: Service Worker chế độ dev của vite-plugin-pwa (devOptions.enabled) cài lại precache mỗi lần tải trang
    // và đón các điều hướng → page.goto đôi khi bị huỷ (net::ERR_ABORTED), và page.route không chặn được yêu cầu
    // do Service Worker xử lý. Service Worker không thuộc phạm vi kiểm thử nên chặn cho mọi ca.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, testDir: './fixtures' },
    { name: 'api', testDir: './tests/api', use: { baseURL: API_URL }, dependencies: ['setup'] },
    { name: 'e2e-chromium', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, dependencies: ['setup'] },
    ...crossBrowser,
    ...realChrome,
  ],
});
