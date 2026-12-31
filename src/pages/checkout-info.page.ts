import type { Locator, Page } from '@playwright/test';
import type { CheckoutInfo } from '../test-data/types';

/** Checkout step one: buyer information. */
export class CheckoutInfoPage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
  }

  /** Same contract as LoginPage.fillForm: `undefined` skips a field, '' is filled. */
  async fillForm(data: Partial<CheckoutInfo>): Promise<void> {
    await this.fillIfDefined(this.firstNameInput, data.firstName);
    await this.fillIfDefined(this.lastNameInput, data.lastName);
    await this.fillIfDefined(this.postalCodeInput, data.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async fillIfDefined(input: Locator, value: string | undefined): Promise<void> {
    if (value === undefined) return;
    await input.fill(value);
  }
}
