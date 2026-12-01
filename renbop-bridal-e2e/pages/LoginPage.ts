import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly otp: Locator;
  readonly otpSubmit: Locator;

  constructor(private page: Page) {
    this.email = page.locator('#login-email');
    this.password = page.locator('#login-password');
    this.submit = page.locator('#login-submit');
    this.otp = page.locator('#otp-code');
    this.otpSubmit = page.locator('#otp-submit');
  }

  async goto() {
    await this.page.goto('/login');
    await this.email.waitFor();
  }

  async fill(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
  }

  /** Gửi form và trả về phản hồi của POST /api/auth/login. */
  async submitAndWait() {
    const [res] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.request().method() === 'POST'),
      this.submit.click(),
    ]);
    return res;
  }

  async submitOtp(code: string) {
    await this.otp.fill(code);
    const [res] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/auth/2fa/verify')),
      this.otpSubmit.click(),
    ]);
    return res;
  }
}
