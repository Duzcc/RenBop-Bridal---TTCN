import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirm: Locator;
  readonly submit: Locator;
  readonly otp: Locator;

  constructor(private page: Page) {
    this.name = page.locator('#register-name');
    this.email = page.locator('#register-email');
    this.password = page.locator('#register-password');
    this.confirm = page.locator('#register-confirm-password');
    this.submit = page.locator('#register-submit');
    this.otp = page.locator('#otp-code');
  }

  async goto() {
    await this.page.goto('/register');
    await this.name.waitFor();
  }

  async fill(d: { name: string; email: string; password: string; confirm: string }) {
    await this.name.fill(d.name);
    await this.email.fill(d.email);
    await this.password.fill(d.password);
    await this.confirm.fill(d.confirm);
  }

  async submitAndWait() {
    const [res] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.request().method() === 'POST'),
      this.submit.click(),
    ]);
    return res;
  }
}
