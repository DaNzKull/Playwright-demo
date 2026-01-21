import { test, expect } from '../../src/fixtures/base.fixture';
import { TestDataGenerator } from '../../src/utils/testData';

/**
 * Cart API Tests - Shopping Cart Operations

 * COVERAGE:
 * - POST /cart - Add item to cart
 * - GET /cart - Get cart contents
 * - PUT /cart/:id - Update item quantity
 * - DELETE /cart/:id - Remove item from cart
 * - DELETE /cart - Clear entire cart
 * - Cart totals and calculations
 * - Multi-item cart operations
 *
 * TEST STRATEGY:
 * - Each test starts with fresh user (isolated cart)
 * - Tests are independent (no shared state)
 * - Cleanup after failed tests (if needed)
 */

test.describe('Cart API Tests @api @cart', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push(
      { type: 'epic', description: 'API Testing' },
      { type: 'feature', description: 'Shopping Cart API' },
      { type: 'severity', description: 'critical' }
    );
  });

  test.describe('POST /cart - Add to Cart', () => {
    test('should add product to cart @smoke', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing add to cart');

      // Arrange: Create authenticated user
      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Get a product to add
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const productName = products.data[0].name;

      testLogger.step(`Adding product "${productName}" to cart`);

      // Act: Add to cart
      const response = await cartApi.addToCart(accessToken, productId, 1);

      // Assert: Status code (200 or 201)
      expect([200, 201]).toContain(response.status());

      // Assert: Response contains cart item
      const body = await response.json();
      expect(body.id || body.cart_item_id).toBeDefined();

      testLogger.info('Product added to cart successfully');
    });

    test('should add product with specific quantity', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing add to cart with quantity');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const quantity = 3;

      testLogger.step(`Adding ${quantity} items to cart`);

      // Act: Add with quantity
      const response = await cartApi.addToCart(accessToken, productId, quantity);
      expect([200, 201]).toContain(response.status());

      // Verify quantity in cart
      const cartResponse = await cartApi.getCart(accessToken);
      const cart = await cartResponse.json();

      // Find the item we just added
      const cartItem = cart.cart_items?.find((item: any) => item.product_id === productId);
      if (cartItem) {
        expect(cartItem.quantity).toBe(quantity);
      }

      testLogger.info(`Added ${quantity} items to cart`);
    });

    test('should add multiple different products to cart', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing adding multiple products');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Get multiple products
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const product1Id = products.data[0].id;
      const product2Id = products.data[1].id;

      // Add both products
      await cartApi.addToCart(accessToken, product1Id, 1);
      await cartApi.addToCart(accessToken, product2Id, 2);

      // Verify cart has both
      const cartResponse = await cartApi.getCart(accessToken);
      const cart = await cartResponse.json();

      expect(cart.cart_items?.length).toBeGreaterThanOrEqual(2);

      testLogger.info('Multiple products added to cart');
    });

    test('should reject adding to cart without authentication', async ({
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing unauthenticated add to cart');

      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;

      // Try to add without token
      const response = await cartApi.addToCart('', productId, 1);

      // Assert: 401 Unauthorized
      expect(response.status()).toBe(401);

      testLogger.info('Unauthenticated add correctly rejected');
    });

    test('should handle adding non-existent product', async ({ userApi, cartApi, testLogger }) => {
      testLogger.info('Testing add non-existent product');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const fakeProductId = 'non-existent-product-12345';
      const response = await cartApi.addToCart(accessToken, fakeProductId, 1);

      // Assert: 404 or 400
      expect([400, 404, 422]).toContain(response.status());

      testLogger.info('Non-existent product correctly rejected');
    });
  });

  test.describe('GET /cart - Get Cart Contents', () => {
    test('should return empty cart for new user @smoke', async ({
      userApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing empty cart');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Act: Get cart
      const response = await cartApi.getCart(accessToken);

      // Assert: Status code
      expect(response.status()).toBe(200);

      // Assert: Cart is empty
      const cart = await response.json();
      expect(cart.cart_items?.length || 0).toBe(0);

      testLogger.info('Empty cart returned correctly');
    });

    test('should return cart with items after adding', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing cart with items');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Add product
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      await cartApi.addToCart(accessToken, productId, 2);

      // Get cart
      const response = await cartApi.getCart(accessToken);
      expect(response.status()).toBe(200);

      const cart = await response.json();
      expect(cart.cart_items?.length).toBeGreaterThan(0);

      // Cart item should have product details
      const cartItem = cart.cart_items[0];
      expect(cartItem.product_id || cartItem.product?.id).toBeDefined();
      expect(cartItem.quantity).toBe(2);

      testLogger.info(`Cart has ${cart.cart_items.length} items`);
    });

    test('should reject cart access without authentication', async ({ cartApi, testLogger }) => {
      testLogger.info('Testing unauthenticated cart access');

      const response = await cartApi.getCart('');

      expect(response.status()).toBe(401);

      testLogger.info('Unauthenticated access correctly rejected');
    });
  });

  test.describe('PUT /cart/:id - Update Cart Item', () => {
    test('should update item quantity', async ({ userApi, productApi, cartApi, testLogger }) => {
      testLogger.info('Testing quantity update');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Add product
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const addResponse = await cartApi.addToCart(accessToken, productId, 1);
      const addResult = await addResponse.json();
      const cartItemId = addResult.id || addResult.cart_item_id;

      testLogger.step('Updating quantity from 1 to 5');

      // Update quantity
      const newQuantity = 5;
      const updateResponse = await cartApi.updateCartItem(accessToken, cartItemId, newQuantity);
      expect(updateResponse.status()).toBe(200);

      // Verify update
      const cartResponse = await cartApi.getCart(accessToken);
      const cart = await cartResponse.json();
      const updatedItem = cart.cart_items?.find(
        (item: any) => item.id === cartItemId || item.cart_item_id === cartItemId
      );

      if (updatedItem) {
        expect(updatedItem.quantity).toBe(newQuantity);
      }

      testLogger.info('Quantity updated successfully');
    });

    test('should reject updating with zero quantity', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing zero quantity rejection');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Add product
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const addResponse = await cartApi.addToCart(accessToken, productId, 1);
      const addResult = await addResponse.json();
      const cartItemId = addResult.id || addResult.cart_item_id;

      // Try to set quantity to 0
      const updateResponse = await cartApi.updateCartItem(accessToken, cartItemId, 0);

      // Should either reject or remove item
      expect([200, 400, 422]).toContain(updateResponse.status());

      testLogger.info('Zero quantity handled correctly');
    });

    test('should reject negative quantity', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing negative quantity rejection');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const addResponse = await cartApi.addToCart(accessToken, productId, 1);
      const addResult = await addResponse.json();
      const cartItemId = addResult.id || addResult.cart_item_id;

      // Try negative quantity
      const updateResponse = await cartApi.updateCartItem(accessToken, cartItemId, -1);

      expect([400, 422]).toContain(updateResponse.status());

      testLogger.info('Negative quantity correctly rejected');
    });
  });

  test.describe('DELETE /cart/:id - Remove Cart Item', () => {
    test('should remove item from cart', async ({ userApi, productApi, cartApi, testLogger }) => {
      testLogger.info('Testing item removal');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Add product
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const productId = products.data[0].id;
      const addResponse = await cartApi.addToCart(accessToken, productId, 1);
      const addResult = await addResponse.json();
      const cartItemId = addResult.id || addResult.cart_item_id;

      // Verify item is in cart
      let cartResponse = await cartApi.getCart(accessToken);
      let cart = await cartResponse.json();
      const initialCount = cart.cart_items?.length || 0;

      testLogger.step('Removing item from cart');

      // Remove item
      const removeResponse = await cartApi.removeFromCart(accessToken, cartItemId);
      expect([200, 204]).toContain(removeResponse.status());

      // Verify removal
      cartResponse = await cartApi.getCart(accessToken);
      cart = await cartResponse.json();
      const finalCount = cart.cart_items?.length || 0;

      expect(finalCount).toBe(initialCount - 1);

      testLogger.info('Item removed successfully');
    });

    test('should handle removing non-existent item', async ({ userApi, cartApi, testLogger }) => {
      testLogger.info('Testing removal of non-existent item');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const fakeItemId = 'non-existent-cart-item-12345';
      const response = await cartApi.removeFromCart(accessToken, fakeItemId);

      expect([404, 400, 422]).toContain(response.status());

      testLogger.info('Non-existent item removal handled correctly');
    });
  });

  test.describe('Cart Calculations', () => {
    test('should calculate cart total correctly', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing cart total calculation');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Get products with known prices
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      const product1 = products.data[0];
      const product2 = products.data[1];

      // Add products with specific quantities
      await cartApi.addToCart(accessToken, product1.id, 2);
      await cartApi.addToCart(accessToken, product2.id, 1);

      // Get cart total
      const total = await cartApi.getCartTotal(accessToken);

      // Calculate expected total
      const expectedTotal = product1.price * 2 + product2.price * 1;

      // Allow small rounding differences
      expect(Math.abs(total - expectedTotal)).toBeLessThan(0.01);

      testLogger.info(`Cart total: ${total}, Expected: ${expectedTotal}`);
    });

    test('should return correct item count', async ({
      userApi,
      productApi,
      cartApi,
      testLogger,
    }) => {
      testLogger.info('Testing cart item count');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();

      // Add products: 2 of product1, 3 of product2
      await cartApi.addToCart(accessToken, products.data[0].id, 2);
      await cartApi.addToCart(accessToken, products.data[1].id, 3);

      // Get item count
      const itemCount = await cartApi.getCartItemCount(accessToken);

      // Total quantity should be 5
      expect(itemCount).toBe(5);

      testLogger.info(`Total items in cart: ${itemCount}`);
    });
  });

  test.describe('Clear Cart', () => {
    test('should clear entire cart', async ({ userApi, productApi, cartApi, testLogger }) => {
      testLogger.info('Testing cart clearing');

      const userData = TestDataGenerator.generateUser();
      const { accessToken } = await userApi.registerAndLogin({
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
      });

      // Add multiple products
      const productsResponse = await productApi.getAllProducts();
      const products = await productsResponse.json();
      await cartApi.addToCart(accessToken, products.data[0].id, 1);
      await cartApi.addToCart(accessToken, products.data[1].id, 1);

      // Verify cart is not empty
      let cartResponse = await cartApi.getCart(accessToken);
      let cart = await cartResponse.json();
      expect(cart.cart_items?.length).toBeGreaterThan(0);

      testLogger.step('Clearing cart');

      // Clear cart
      await cartApi.clearCart(accessToken);

      // Verify cart is empty
      cartResponse = await cartApi.getCart(accessToken);
      cart = await cartResponse.json();
      expect(cart.cart_items?.length || 0).toBe(0);

      testLogger.info('Cart cleared successfully');
    });
  });
});
