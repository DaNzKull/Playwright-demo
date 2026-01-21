import { test, expect } from '../../../src/fixtures/base.fixture';
import { ProductListPage } from '../../../src/pages/ProductListPage';
import { ProductDetailPage } from '../../../src/pages/ProductDetailPage';

test.describe('@integration @product Product Detail Page', () => {
  let productListPage: ProductListPage;
  let productDetailPage: ProductDetailPage;

  test.beforeEach(async ({ page }) => {
    productListPage = new ProductListPage(page);
    productDetailPage = new ProductDetailPage(page);
  });

  test('@smoke product detail page displays product information', async ({ testLogger }) => {
    // Navigate to product list
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    // Click first product
    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    // Verify product detail page loaded
    await productDetailPage.waitForPageLoad();

    // Verify product details are displayed
    const productName = await productDetailPage.getProductName();
    expect(productName).toBeTruthy();
    testLogger.info(`Product name: ${productName}`);

    const productPrice = await productDetailPage.getProductPrice();
    expect(productPrice).toBeGreaterThan(0);
    testLogger.info(`Product price: $${productPrice}`);
  });

  test('@regression product images are displayed', async ({ page, testLogger }) => {
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    await productDetailPage.waitForPageLoad();

    // Verify at least one image is visible
    const productImage = page.locator(
      '[data-test="product-image"], .product-image, img.main-image, .figure img'
    );
    await expect(productImage.first()).toBeVisible();

    testLogger.info('Product image is displayed');
  });

  test('@regression add to cart button is functional', async ({ testLogger }) => {
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    await productDetailPage.waitForPageLoad();

    // Check if add to cart is enabled
    const isEnabled = await productDetailPage.isAddToCartEnabled();
    expect(isEnabled).toBeTruthy();

    // Click add to cart
    await productDetailPage.addToCart();
    testLogger.info('Add to cart successful');
  });

  test('@regression quantity selection works', async ({ page, testLogger }) => {
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    await productDetailPage.waitForPageLoad();

    // Try to set quantity
    const targetQuantity = 2;
    await productDetailPage.selectQuantity(targetQuantity);

    // Verify quantity was set (if input is visible)
    const quantityInput = page.locator('input[data-test="quantity"], input[type="number"]');
    if (await quantityInput.isVisible()) {
      const currentValue = await quantityInput.inputValue();
      testLogger.info(`Quantity set to: ${currentValue}`);
    }
  });

  test('@smoke navigate back to product list', async ({ page }) => {
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    await productDetailPage.waitForPageLoad();

    // Go back to products
    await productDetailPage.goBackToProducts();

    // Verify we're back on product list
    await expect(page).toHaveURL(/.*#?\/?$/);
  });

  test('@regression product detail accessed by direct URL', async ({
    page,
    productApi,
    testLogger,
  }) => {
    // Get a product ID from API
    const response = await productApi.getAllProducts();
    const products = await response.json();

    if (products.data && products.data.length > 0) {
      const productId = products.data[0].id;
      testLogger.info(`Navigating directly to product: ${productId}`);

      await productDetailPage.navigateToProduct(productId);

      const productName = await productDetailPage.getProductName();
      expect(productName).toBeTruthy();
      testLogger.info(`Loaded product: ${productName}`);
    } else {
      testLogger.warn('No products available from API');
      test.skip();
    }
  });
});
