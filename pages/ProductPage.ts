import { Page } from '@playwright/test';

export class ProductPage {
  constructor(private page: Page) {}

  async scrollToRelatedProducts() {
    try {
      await this.page.locator('#related-products').scrollIntoViewIfNeeded({ timeout: 3000 });
    } catch (error) {
      // Element not found or not visible, continue
    }
  }
}
