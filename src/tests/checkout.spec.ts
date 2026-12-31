import { expect, test } from '../fixtures';
import {
  buildCheckoutInfo,
  CHECKOUT_ERRORS,
  expectedSummary,
  ORDER_COMPLETE_HEADER,
  PRODUCTS,
} from '../test-data/checkout.data';
import type { CheckoutInfo } from '../test-data/types';

const ORDER = [PRODUCTS.backpack, PRODUCTS.bikeLight];
const ORDER_NAMES = ORDER.map((p) => p.name);

const MISSING_FIELD_CASES: { id: string; field: keyof CheckoutInfo }[] = [
  { id: 'CO02', field: 'firstName' },
  { id: 'CO03', field: 'lastName' },
  { id: 'CO04', field: 'postalCode' },
];

// Every case starts logged in (inventory fixture), on checkout step one, with ORDER in the cart.
test.beforeEach(async ({ inventory, cart }) => {
  await inventory.addToCart(ORDER_NAMES);
  await expect(inventory.cartBadge).toHaveText(String(ORDER.length));
  await inventory.openCart();
  await expect(cart.itemNames).toHaveText(ORDER_NAMES);
  await cart.checkout();
});

test.describe('Checkout - success', () => {
  test('CO01 - completes the order with valid buyer info', async ({
    page,
    inventory,
    checkoutInfo,
    checkoutOverview,
    checkoutComplete,
  }) => {
    await checkoutInfo.fillForm(buildCheckoutInfo());
    await checkoutInfo.continue();

    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutOverview.itemNames).toHaveText(ORDER_NAMES);
    const summary = expectedSummary(ORDER);
    await expect(checkoutOverview.subtotalLabel).toHaveText(summary.subtotal);
    await expect(checkoutOverview.taxLabel).toHaveText(summary.tax);
    await expect(checkoutOverview.totalLabel).toHaveText(summary.total);

    await checkoutOverview.finish();

    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutComplete.header).toHaveText(ORDER_COMPLETE_HEADER);
    await expect(inventory.cartBadge).toBeHidden();
  });
});

test.describe('Checkout - missing buyer info', () => {
  for (const { id, field } of MISSING_FIELD_CASES) {
    test(`${id} - blocks checkout when ${field} is missing`, async ({
      page,
      inventory,
      checkoutInfo,
    }) => {
      await checkoutInfo.fillForm({ ...buildCheckoutInfo(), [field]: undefined });
      await checkoutInfo.continue();

      await expect(page).toHaveURL(/checkout-step-one\.html/);
      await expect(checkoutInfo.errorMessage).toHaveText(CHECKOUT_ERRORS[field]);
      // Order not placed: the cart still holds the items.
      await expect(inventory.cartBadge).toHaveText(String(ORDER.length));
    });
  }
});
