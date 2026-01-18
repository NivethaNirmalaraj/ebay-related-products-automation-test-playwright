import { Page, expect } from '@playwright/test';

export class RelatedProductsPage {
  section;
  productCards;

  constructor(private page: Page) {
    this.section = this.page.locator('#related-products');
    this.productCards = this.page.locator('.related-product-card');
  }

  async verifySectionVisible() {
    await expect(this.section).toBeVisible();
  }

  async verifyMaxSixProducts() {
    const count = await this.productCards.count();
    expect(count).toBeLessThanOrEqual(6);
  }

  async verifyProductDetails() {
    const first = this.productCards.first();
    await expect(first.locator('.product-image')).toBeVisible();
    await expect(first.locator('.product-name')).toBeVisible();
    await expect(first.locator('.product-price')).toBeVisible();
    await expect(first.locator('.product-rating')).toBeVisible();
  }

  async verifyNoDuplicates() {
    const names = await this.page.$$eval('.product-name', els =>
      els.map(e => e.textContent)
    );
    const unique = new Set(names);
    expect(unique.size).toBe(names.length);
  }

  async clickFirstProduct() {
    await this.productCards.first().click();
  }
}
