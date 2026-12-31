import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { CheckoutCompletePage } from '../pages/checkout-complete.page';
import { CheckoutInfoPage } from '../pages/checkout-info.page';
import { CheckoutOverviewPage } from '../pages/checkout-overview.page';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';
import { authFileFor } from '../test-data/accounts';
import type { LoginData } from '../test-data/types';

// If third-party ads/trackers can intercept clicks on the target site, list their hosts
// here and block them below. Don't guess silently — verify the block with real network
// capture once (see REVIEW-NOTES.md section 3 if you generated it).
// const AD_HOSTS = /(doubleclick\.net|googlesyndication\.com)/;

/** Set per project in playwright.config.ts (one project per account). */
export interface AccountOptions {
  account: LoginData;
}

interface Fixtures {
  /** Where auth.setup.ts saves this account's session. */
  authFile: string;
  login: LoginPage;
  /** Already logged in as `account`, sitting on the inventory page. */
  inventory: InventoryPage;
  cart: CartPage;
  checkoutInfo: CheckoutInfoPage;
  checkoutOverview: CheckoutOverviewPage;
  checkoutComplete: CheckoutCompletePage;
}

export const test = base.extend<AccountOptions & Fixtures>({
  // No default account: every project in playwright.config.ts sets one from env.
  account: [
    // Playwright requires a destructured first argument, even when empty.
    // eslint-disable-next-line no-empty-pattern
    ({}): Promise<void> =>
      Promise.reject(new Error('This project sets no `account` (see playwright.config.ts).')),
    { option: true },
  ],

  login: async ({ page }, use) => {
    // await page.route(AD_HOSTS, (route) => route.abort());

    const login = new LoginPage(page);
    await login.goto();
    await use(login);
  },

  authFile: async ({ account }, use) => {
    await use(authFileFor(account.username));
  },

  // The project's storageState (saved by auth.setup.ts) already holds the session:
  // no password is typed here.
  inventory: async ({ page, account }, use) => {
    const inventory = new InventoryPage(page);
    await inventory.goto();
    // Fail here with a clear message instead of a confusing locator timeout later.
    await expect(page, `no valid session for "${account.username}"`).toHaveURL(/inventory\.html/);
    await use(inventory);
  },

  cart: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInfo: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },
  checkoutOverview: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutComplete: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },
});

export { expect };
