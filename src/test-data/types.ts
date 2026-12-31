/**
 * Everything the form needs to submit and everything it shows back after success.
 * Every field is readonly: one base object is shared by every test (see
 * accountsFromEnv in accounts.ts), so a test that mutated
 * a field in place would corrupt every test that runs after it in the same worker.
 */
export interface LoginData {
  readonly username: string;
  readonly password: string;
}

/** Checkout step one form. */
export interface CheckoutInfo {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}

export interface Product {
  readonly name: string;
  readonly price: number;
}
