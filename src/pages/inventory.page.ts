import type { Locator, Page } from '@playwright/test';

export class InventoryPage {
  private readonly page: Page;

  readonly title: Locator;
  readonly items: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;

    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  item(productName: string): Locator {
    return this.items.filter({ hasText: productName });
  }

  async addToCart(productNames: readonly string[]): Promise<void> {
    for (const name of productNames) {
      await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
    }
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
