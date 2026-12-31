import type { CheckoutInfo, Product } from './types';

const BASE_CHECKOUT_INFO: CheckoutInfo = {
  firstName: 'Test',
  lastName: 'Buyer',
  postalCode: '700000',
};

/** Returns a fresh, valid buyer; a test only states what it varies. */
export function buildCheckoutInfo(overrides: Partial<CheckoutInfo> = {}): CheckoutInfo {
  return { ...BASE_CHECKOUT_INFO, ...overrides };
}

export const PRODUCTS = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
} as const satisfies Record<string, Product>;

// SauceDemo applies a flat 8% tax on the item total.
const TAX_RATE = 0.08;

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** The three summary lines the overview page should show for these products. */
export function expectedSummary(products: readonly Product[]): {
  subtotal: string;
  tax: string;
  total: string;
} {
  const itemTotal = products.reduce((sum, p) => sum + p.price, 0);
  const tax = Math.round(itemTotal * TAX_RATE * 100) / 100;
  return {
    subtotal: `Item total: ${money(itemTotal)}`,
    tax: `Tax: ${money(tax)}`,
    total: `Total: ${money(itemTotal + tax)}`,
  };
}

export const ORDER_COMPLETE_HEADER = 'Thank you for your order!';
export const CHECKOUT_ERRORS = {
  firstName: 'Error: First Name is required',
  lastName: 'Error: Last Name is required',
  postalCode: 'Error: Postal Code is required',
} as const satisfies Record<keyof CheckoutInfo, string>;
