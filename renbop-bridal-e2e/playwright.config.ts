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
  // NO_XFF=1: các lần gọi API xác thực bị giãn cách (tối đa 4 lần/phút) nên một test có thể chờ hơn 1 phút
  timeout: relaxed ? 60_000 : process.env.NO_XFF === '1' ? 240_000 : 90_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'results/junit.xml' }],
    ['json', { outputFile: 'results/results.json' }],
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
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, testDir: './fixtures' },
    { name: 'api', testDir: './tests/api', use: { baseURL: API_URL }, dependencies: ['setup'] },
    { name: 'e2e-chromium', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, dependencies: ['setup'] },
    ...crossBrowser,
    ...realChrome,
  ],
});
