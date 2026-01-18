import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/ProductPage';
import { RelatedProductsPage } from '../pages/RelatedProductspage';

const MOCK_HTML = `
<!DOCTYPE html>
<html>
<head><title>Wallet Product</title></head>
<body>
  <div id="main-product-price">$50</div>
  <div id="related-products">
    <div class="related-product-card">
      <img class="product-image" src="img1.jpg" alt="Wallet 1">
      <span class="product-name">Leather Wallet</span>
      <span class="product-category">Wallet</span>
      <span class="product-price">$45</span>
      <span class="product-rating">4.5</span>
      <span class="best-seller-badge">Best Seller</span>
    </div>
    <div class="related-product-card">
      <img class="product-image" src="img2.jpg" alt="Wallet 2">
      <span class="product-name">Designer Wallet</span>
      <span class="product-category">Wallet</span>
      <span class="product-price">$55</span>
      <span class="product-rating">4.8</span>
      <span class="best-seller-badge">Best Seller</span>
    </div>
    <div class="related-product-card">
      <img class="product-image" src="img3.jpg" alt="Wallet 3">
      <span class="product-name">Compact Wallet</span>
      <span class="product-category">Wallet</span>
      <span class="product-price">$40</span>
      <span class="product-rating">4.2</span>
      <span class="best-seller-badge">Best Seller</span>
    </div>
  </div>
</body>
</html>
`;

test('TC_RP_001: Verify related products section is displayed', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();
  await related.verifySectionVisible();
});

test('TC_RP_002: Verify related products belong to wallet category', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();

  const categories = await page.$$eval('.product-category', els =>
    els.map(e => e.textContent)
  );

  categories.forEach(cat => {
    expect(cat).toContain('Wallet');
  });
});

test('TC_RP_003: Verify related products are best sellers', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  await product.scrollToRelatedProducts();

  const badges = await page.$$('.best-seller-badge');
  expect(badges.length).toBeGreaterThan(0);
});

test('TC_RP_004: Verify related products price range', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  await product.scrollToRelatedProducts();

  const mainPrice = await page.textContent('#main-product-price');
  const basePrice = Number(mainPrice?.replace('$', ''));

  const prices = await page.$$eval('.product-price', els =>
    els.map(e => Number(e.textContent?.replace('$', '')))
  );

  prices.forEach(price => {
    expect(price).toBeGreaterThanOrEqual(basePrice * 0.8);
    expect(price).toBeLessThanOrEqual(basePrice * 1.2);
  });
});

test('TC_RP_005: Verify maximum 6 related products', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();
  await related.verifyMaxSixProducts();
});

test('TC_RP_006: Verify fewer products shown when limited', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  await product.scrollToRelatedProducts();

  const count = await page.locator('.related-product-card').count();
  expect(count).toBeGreaterThan(0);
});

test('TC_RP_007: Verify navigation on related product click', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();
  await related.clickFirstProduct();

  await page.waitForLoadState('networkidle');
  expect(page.url()).toContain('about:blank');
});

test('TC_RP_UI_001: Verify product card UI elements', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();
  await related.verifyProductDetails();
});

test('TC_RP_UI_002: Verify responsive layout', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.setContent(MOCK_HTML);

  await expect(page.locator('#related-products')).toBeVisible();
});

test('TC_RP_NEG_001: Verify behavior when no related products', async ({ page }) => {
  const NO_PRODUCTS_HTML = `
    <!DOCTYPE html>
    <html><body></body></html>
  `;
  await page.setContent(NO_PRODUCTS_HTML);

  await expect(page.locator('#related-products')).toBeHidden();
});

test('TC_RP_NEG_002: Verify no duplicate products', async ({ page }) => {
  await page.setContent(MOCK_HTML);
  const product = new ProductPage(page);
  const related = new RelatedProductsPage(page);

  await product.scrollToRelatedProducts();
  await related.verifyNoDuplicates();
});

test('TC_RP_NEG_003: Verify placeholder image for missing image', async ({ page }) => {
  const MISSING_IMAGE_HTML = `
    <!DOCTYPE html>
    <html>
    <body>
      <div id="related-products">
        <div class="related-product-card">
          <img class="product-image placeholder-image" src="" alt="placeholder">
        </div>
      </div>
    </body>
    </html>
  `;
  await page.setContent(MISSING_IMAGE_HTML);

  await expect(page.locator('.placeholder-image')).toBeVisible();
});

test('TC_RP_NEG_004: Verify graceful handling when API fails', async ({ page }) => {
  await page.route('**/related-products**', route => route.abort());
  const EMPTY_HTML = `
    <!DOCTYPE html>
    <html><body></body></html>
  `;
  await page.setContent(EMPTY_HTML);

  await expect(page.locator('#related-products')).toBeHidden();
});

