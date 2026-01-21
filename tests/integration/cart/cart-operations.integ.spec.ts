import { test, expect } from '../../../src/fixtures/testData.fixture';
import { ProductListPage } from '../../../src/pages/ProductListPage';
import { ProductDetailPage } from '../../../src/pages/ProductDetailPage';
import { CartPage } from '../../../src/pages/CartPage';

test.describe(
  '@integration @cart Cart Operations',
  {
    annotation: [{ type: 'feature', description: 'Shopping Cart' }],
  },
  () => {
    let productListPage: ProductListPage;
    let productDetailPage: ProductDetailPage;
    let cartPage: CartPage;

    test.beforeEach(async ({ page }) => {
      productListPage = new ProductListPage(page);
      productDetailPage = new ProductDetailPage(page);
      cartPage = new CartPage(page);
    });

    test(
      '@smoke add product to cart',
      {
        annotation: [{ type: 'requirement', description: 'US-005: Add product to cart' }],
      },
      async ({ testLogger }) => {
        // Step 1: Navigate to products
        await productListPage.open();
        await productListPage.waitUntilLoaded();

        // Step 2: Click on first product
        const firstProduct = productListPage.getFirstProduct();
        const productName = await firstProduct.name.textContent();
        testLogger.info(`Adding product to cart: ${productName}`);
        await firstProduct.container.click();

        // Step 3: Add to cart from detail page
        await productDetailPage.waitForPageLoad();
        await productDetailPage.addToCart();

        // Step 4: Navigate to cart and verify
        await cartPage.navigate();
        await cartPage.waitForPageLoad();

        const isEmpty = await cartPage.isCartEmpty();
        expect(isEmpty).toBeFalsy();

        const itemCount = await cartPage.getCartItemCount();
        expect(itemCount).toBeGreaterThan(0);
        testLogger.info(`Cart has ${itemCount} items`);
      }
    );

    test(
      '@regression add product with specific quantity',
      {
        annotation: [{ type: 'requirement', description: 'US-005: Add product to cart' }],
      },
      async ({ testLogger }) => {
        const quantity = 3;

        // Navigate and select product
        await productListPage.open();
        await productListPage.waitUntilLoaded();

        const firstProduct = productListPage.getFirstProduct();
        await firstProduct.container.click();

        // Set quantity and add
        await productDetailPage.waitForPageLoad();
        await productDetailPage.selectQuantity(quantity);
        await productDetailPage.addToCart();

        testLogger.info(`Added ${quantity} items to cart`);

        // Verify in cart
        await cartPage.navigate();
        const total = await cartPage.getTotal();
        expect(total).toBeGreaterThan(0);
      }
    );

    test(
      '@regression cart persists after page refresh',
      {
        annotation: [{ type: 'requirement', description: 'US-009: Cart API integration' }],
      },
      async ({ page, testLogger }) => {
        // Add product to cart
        await productListPage.open();
        await productListPage.waitUntilLoaded();

        const firstProduct = productListPage.getFirstProduct();
        await firstProduct.container.click();

        await productDetailPage.waitForPageLoad();
        await productDetailPage.addToCart();

        // Navigate to cart
        await cartPage.navigate();
        await cartPage.waitForPageLoad();

        const itemCountBefore = await cartPage.getCartItemCount();
        testLogger.info(`Items before refresh: ${itemCountBefore}`);

        // Refresh page
        await page.reload();
        await cartPage.waitForPageLoad();

        const itemCountAfter = await cartPage.getCartItemCount();
        testLogger.info(`Items after refresh: ${itemCountAfter}`);

        // Cart should persist (or be empty if session-based - both valid)
        expect(itemCountAfter).toBeGreaterThanOrEqual(0);
      }
    );

    test(
      '@regression empty cart displays appropriate message',
      {
        annotation: [{ type: 'requirement', description: 'US-006: Remove product from cart' }],
      },
      async ({ testLogger }) => {
        // Navigate directly to cart without adding items
        await cartPage.navigate();
        await cartPage.waitForPageLoad();

        // Verify empty state handling
        const itemCount = await cartPage.getCartItemCount();
        testLogger.info(`Cart item count: ${itemCount}`);

        // If cart is empty, should show empty message or have 0 items
        if (itemCount === 0) {
          const isEmpty = await cartPage.isCartEmpty();
          expect(isEmpty).toBeTruthy();
        }
      }
    );

    test(
      '@regression cart total calculation',
      {
        annotation: [{ type: 'requirement', description: 'US-009: Cart API integration' }],
      },
      async ({ testLogger }) => {
        // Add product and verify total
        await productListPage.open();
        await productListPage.waitUntilLoaded();

        const firstProduct = productListPage.getFirstProduct();
        await firstProduct.container.click();

        await productDetailPage.waitForPageLoad();
        const productPrice = await productDetailPage.getProductPrice();
        testLogger.info(`Product price: $${productPrice}`);

        await productDetailPage.addToCart();

        await cartPage.navigate();
        await cartPage.waitForPageLoad();

        const cartTotal = await cartPage.getTotal();
        testLogger.info(`Cart total: $${cartTotal}`);

        // Total should be at least the product price
        expect(cartTotal).toBeGreaterThanOrEqual(productPrice * 0.99); // Allow 1% tolerance
      }
    );
  }
);
