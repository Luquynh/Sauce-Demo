import type { Locator, Page } from '@playwright/test';
import type { LoginData } from '../test-data/types';

export class LoginPage {
  private readonly page: Page;

  // Locators are public (only `page` is private) so a new test assertion never
  // forces an edit to this file. See REVIEW-NOTES.md section 2.2 if you generated it.
  readonly form: Locator;
  readonly submitButton: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    this.form = page.locator('form');
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.submitButton = page.getByRole('button', { name: 'Login' });
    // The error banner has no accessible role of its own; SauceDemo marks it with
    // a stable data-test attribute instead.
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /**
   * Fills every field the data defines; a field the data leaves out is not touched.
   * `undefined` means "no value for this field" (skip it); an empty string IS a
   * value and gets filled. See REVIEW-NOTES.md section 2.5 if you generated it.
   */
  async fillForm(data: Partial<LoginData>): Promise<void> {
    await this.fillIfDefined(this.usernameInput, data.username);
    if (data.password !== undefined) await this.fillSecret(this.passwordInput, data.password);
  }

  /**
   * Types a secret without putting it in a step title: `fill('x')` is reported as
   * `Fill "x"` in the HTML report and Allure. Here the step is only "Evaluate".
   * The value still travels in the trace, so projects that call this keep trace off
   * (see playwright.config.ts). insertText fires real input events, so React sees it.
   */
  async fillSecret(input: Locator, value: string): Promise<void> {
    await input.evaluate((el: HTMLInputElement, secret) => {
      el.focus();
      el.select();
      document.execCommand('insertText', false, secret);
    }, value);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  /**
   * Fills the input when the data defines a value for this field; leaves it alone
   * otherwise. Use this instead of a bare `if` for every simple text field.
   */
  async fillIfDefined(input: Locator, value: string | undefined): Promise<void> {
    if (value === undefined) return;
    await input.fill(value);
  }
}
