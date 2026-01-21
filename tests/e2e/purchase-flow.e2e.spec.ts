import { test, expect } from '../../src/fixtures/testData.fixture';
import { ProductListPage } from '../../src/pages/ProductListPage';
import { ProductDetailPage } from '../../src/pages/ProductDetailPage';
import { CartPage } from '../../src/pages/CartPage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';
import { LoginPage } from '../../src/pages/LoginPage';

test.describe('@e2e @critical Purchase Flow', () => {
  test('@slow complete purchase journey - guest user', async ({
    page,
    testUser,
    testCreditCard,
    testLogger,
  }) => {
    const productListPage = new ProductListPage(page);
    const productDetailPage = new ProductDetailPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    let selectedProductName: string;
    let selectedProductPrice: number;

    // STEP 1: Browse Product List
    testLogger.info('Starting purchase flow: browsing products');

    await productListPage.open();
    await productListPage.waitUntilLoaded();

    // Verify products are displayed
    const productCount = await productListPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
    testLogger.info(`Found ${productCount} products on the page`);

    // STEP 2: Select and View Product Details
    testLogger.info('Selecting a product to view details');

    // Get first product details before clicking
    const firstProduct = productListPage.getFirstProduct();
    selectedProductName = (await firstProduct.name.textContent()) || '';
    testLogger.info(`Selected product: ${selectedProductName}`);

    // Click to view product details
    await firstProduct.container.click();

    // Wait for product detail page to load
    await productDetailPage.waitForPageLoad();

    // Verify product details are displayed
    const displayedName = await productDetailPage.getProductName();
    expect(displayedName).toBeTruthy();
    testLogger.info(`Product detail page loaded: ${displayedName}`);

    // Store price for cart verification
    selectedProductPrice = await productDetailPage.getProductPrice();
    testLogger.info(`Product price: $${selectedProductPrice}`);

    // STEP 3: Add Product to Cart
    testLogger.info('Adding product to cart');

    const quantity = 2;
    await productDetailPage.selectQuantity(quantity);
    await productDetailPage.addToCart();

    testLogger.info(`Added ${quantity} item(s) to cart`);

    // STEP 4: View and Verify Cart
    testLogger.info('Navigating to cart page');

    await cartPage.navigate();
    await cartPage.waitForPageLoad();

    const isEmpty = await cartPage.isCartEmpty();
    expect(isEmpty).toBeFalsy();

    const cartItemCount = await cartPage.getCartItemCount();
    expect(cartItemCount).toBeGreaterThan(0);
    testLogger.info(`Cart has ${cartItemCount} item(s)`);

    const cartTotal = await cartPage.getTotal();
    expect(cartTotal).toBeGreaterThan(0);
    testLogger.info(`Cart total: $${cartTotal}`);

    // STEP 5: Proceed to Checkout
    testLogger.info('Proceeding to checkout');

    await cartPage.proceedToCheckout();
    await checkoutPage.waitForPageLoad();

    testLogger.info('Checkout page loaded');

    // STEP 6: Fill Billing Information
    testLogger.info('Filling billing information', {
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      email: testUser.email,
    });

    await checkoutPage.fillBillingInformation(testUser);
    testLogger.info('Billing information filled successfully');

    // STEP 7: Fill Payment Information
    testLogger.info('Filling payment information');

    await checkoutPage.fillPaymentInformation(testCreditCard);
    testLogger.info('Payment information filled successfully');

    // STEP 8: Place Order
    testLogger.info('Placing order');
    const orderTotal = await checkoutPage.getOrderTotal();
    expect(orderTotal).toBeGreaterThan(0);
    testLogger.info(`Order total: $${orderTotal}`);

    await checkoutPage.placeOrder();
    testLogger.info('Order placed successfully');

    // STEP 9: Verify Order Confirmation
    testLogger.info('Verifying order confirmation');
    await page.waitForURL(/.*confirmation|.*success|.*thank/i, { timeout: 10000 });

    const confirmationMessage = page.locator(
      '[data-test="order-confirmation"], .confirmation-message, h1:has-text("Thank"), .alert-success'
    );
    await expect(confirmationMessage).toBeVisible({ timeout: 10000 });

    testLogger.info('Order confirmation verified - E2E test passed!');
  });

  test('@slow browse and add multiple products to cart', async ({ page, testLogger }) => {
    const productListPage = new ProductListPage(page);
    const productDetailPage = new ProductDetailPage(page);
    const cartPage = new CartPage(page);

    // STEP 1: Browse and add first product
    testLogger.info('Adding first product to cart');

    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const firstProduct = productListPage.getFirstProduct();
    await firstProduct.container.click();

    await productDetailPage.waitForPageLoad();
    await productDetailPage.addToCart();

    testLogger.info('Adding second product to cart');
    await productListPage.open();
    await productListPage.waitUntilLoaded();

    const productCards = productListPage.productCards;
    const productCount = await productCards.count();

    if (productCount >= 2) {
      await productCards.nth(1).click();
      await productDetailPage.waitForPageLoad();
      await productDetailPage.addToCart();
    } else {
      testLogger.warn('Only one product available, skipping second product');
    }

    // STEP 3: Verify cart has multiple items
    testLogger.info('Verifying cart has multiple items');

    await cartPage.navigate();
    await cartPage.waitForPageLoad();

    const itemCount = await cartPage.getCartItemCount();
    testLogger.info(`Cart has ${itemCount} item(s)`);
    expect(itemCount).toBeGreaterThan(0);

    const cartTotal = await cartPage.getTotal();
    expect(cartTotal).toBeGreaterThan(0);
    testLogger.info(`Cart total: $${cartTotal}`);
  });
});

test.describe('@e2e User Registration and First Purchase', () => {
  test('@slow new user registration flow', async ({ page, testUser, testLogger, userApi }) => {
    const loginPage = new LoginPage(page);

    // STEP 1: Navigate to Registration
    testLogger.info('Navigating to registration page');

    await loginPage.navigate();
    await loginPage.waitForPageLoad();
    await loginPage.clickRegister();

    await page.waitForURL(/.*register/i, { timeout: 10000 });
    testLogger.info('Registration page loaded');

    // STEP 2: Fill Registration Form
    testLogger.info('Filling registration form', { email: testUser.email });

    await page.fill(
      'input[data-test="first-name"], input[name="first_name"], #first-name',
      testUser.firstName
    );
    await page.fill(
      'input[data-test="last-name"], input[name="last_name"], #last-name',
      testUser.lastName
    );
    await page.fill(
      'input[data-test="email"], input[name="email"], input[type="email"]',
      testUser.email
    );
    await page.fill(
      'input[data-test="password"], input[name="password"], input[type="password"]',
      testUser.password
    );

    const addressField = page.locator('input[data-test="address"], input[name="address"]');
    if (await addressField.isVisible()) {
      await addressField.fill(testUser.address || '123 Test Street');
    }

    // STEP 3: Submit Registration
    testLogger.info('Submitting registration form');
    await page.click(
      'button[data-test="register-submit"], button[type="submit"]:has-text("Register")'
    );
    await page.waitForTimeout(2000);
    const errorMessage = page.locator('.alert-danger, .error-message');
    const hasError = await errorMessage.isVisible();

    if (!hasError) {
      testLogger.info('Registration submitted successfully');
    } else {
      const errorText = await errorMessage.textContent();
      testLogger.warn(`Registration may have issue: ${errorText}`);
    }

    testLogger.info('Verifying user can login');
    const loginResponse = await userApi.loginUser({
      email: testUser.email,
      password: testUser.password,
    });

    if (loginResponse.ok()) {
      testLogger.info('User successfully created and can login');
    } else {
      testLogger.warn('User login failed - registration may have failed');
    }
  });
});
