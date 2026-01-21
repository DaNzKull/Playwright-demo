import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

export class CartPage extends BasePage {
  protected readonly pageUrl = '/cart';
  protected readonly pageTitleText = 'Shopping Cart';

  private readonly cartItems: Locator;
  private readonly cartItemRow: Locator;
  private readonly cartItemName: Locator;
  private readonly cartSubtotal: Locator;
  private readonly cartTotal: Locator;
  private readonly proceedToCheckoutButton: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly emptyCartMessage: Locator;
  private readonly clearCartButton: Locator;

  constructor(page: any) {
    super(page);

    this.cartItems = this.page.locator('[data-test="cart-item"], .cart-item, .table tbody tr');
    this.cartItemRow = this.page.locator('[data-test="cart-item"], .cart-item, .table tbody tr');
    this.cartItemName = this.page.locator('[data-test="product-name"], .product-name, .item-name');
    this.cartSubtotal = this.page.locator('[data-test="cart-subtotal"], .cart-subtotal, .subtotal');
    this.cartTotal = this.page.locator('[data-test="cart-total"], .cart-total, .total-price');
    this.proceedToCheckoutButton = this.page.locator(
      'button[data-test="proceed-checkout"], button:has-text("Proceed"), a[href*="checkout"]'
    );
    this.continueShoppingButton = this.page.locator(
      'button[data-test="continue-shopping"], a:has-text("Continue Shopping")'
    );
    this.emptyCartMessage = this.page.locator(
      '[data-test="empty-cart"], .empty-cart-message, p:has-text("empty")'
    );
    this.clearCartButton = this.page.locator(
      'button[data-test="clear-cart"], button:has-text("Clear Cart")'
    );

    logger.debug('CartPage initialized with locators');
  }

  async getCartItemCount(): Promise<number> {
    logger.debug('Counting cart items');

    const isEmpty = await this.isElementVisible(this.emptyCartMessage);
    if (isEmpty) {
      logger.info('Cart is empty');
      return 0;
    }

    const count = await this.cartItems.count();
    logger.info(`Cart has ${count} items`);
    return count;
  }

  async isCartEmpty(): Promise<boolean> {
    const isEmpty = await this.isElementVisible(this.emptyCartMessage);
    const itemCount = await this.getCartItemCount();
    return isEmpty || itemCount === 0;
  }

  private async getCartItemByName(productName: string): Promise<Locator> {
    logger.debug(`Finding cart item: ${productName}`);

    const item = this.cartItemRow.filter({ hasText: productName });
    const count = await item.count();
    if (count === 0) {
      throw new Error(`Product not found in cart: ${productName}`);
    }

    return item.first();
  }

  async getCartProductNames(): Promise<string[]> {
    logger.debug('Fetching all cart product names');

    const names = await this.cartItemName.allTextContents();
    const trimmedNames = names.map((n) => n.trim()).filter((n) => n.length > 0);
    logger.info(`Cart products: ${trimmedNames.join(', ')}`);
    return trimmedNames;
  }

  async updateItemQuantity(productName: string, quantity: number): Promise<void> {
    logger.info(`Updating quantity of ${productName} to ${quantity}`);

    const item = await this.getCartItemByName(productName);
    const quantityInput = item.locator(
      'input[data-test="quantity"], input[name="quantity"], input[type="number"]'
    );

    await quantityInput.clear();
    await quantityInput.fill(quantity.toString());
    await quantityInput.press('Enter');
    await this.page.waitForTimeout(500);

    logger.info(`Quantity updated for ${productName}`);
  }

  async removeItem(productName: string): Promise<void> {
    logger.info(`Removing ${productName} from cart`);

    const item = await this.getCartItemByName(productName);
    const removeButton = item.locator(
      'button[data-test="remove-item"], .btn-remove, button:has-text("Remove")'
    );

    await removeButton.click();
    await this.page.waitForTimeout(500);

    logger.info(`${productName} removed from cart`);
  }

  async getSubtotal(): Promise<number> {
    logger.debug('Fetching cart subtotal');

    const subtotalText = await this.getElementText(this.cartSubtotal);
    const subtotal = this.parsePrice(subtotalText);
    logger.info(`Cart subtotal: ${subtotal}`);
    return subtotal;
  }

  async getTotal(): Promise<number> {
    logger.debug('Fetching cart total');

    const totalText = await this.getElementText(this.cartTotal);
    const total = this.parsePrice(totalText);
    logger.info(`Cart total: ${total}`);
    return total;
  }

  private parsePrice(priceText: string): number {
    let cleaned = priceText.replace(/[^0-9.,]/g, '');

    if (cleaned.includes(',') && !cleaned.includes('.')) {
      cleaned = cleaned.replace(',', '.');
    }

    if (cleaned.match(/,\d{3}/)) {
      cleaned = cleaned.replace(/,/g, '');
    }

    const price = parseFloat(cleaned);
    if (isNaN(price)) {
      logger.warn(`Failed to parse price: ${priceText}, returning 0`);
      return 0;
    }

    return price;
  }

  async proceedToCheckout(): Promise<void> {
    logger.info('Clicking proceed to checkout');

    await this.waitForNavigation(async () => {
      await this.clickElement(this.proceedToCheckoutButton, 'Proceed to Checkout button');
    });

    logger.info('Navigated to checkout page');
  }

  async continueShopping(): Promise<void> {
    logger.info('Clicking continue shopping');

    await this.waitForNavigation(async () => {
      await this.clickElement(this.continueShoppingButton, 'Continue Shopping button');
    });

    logger.info('Navigated back to products');
  }

  async clearCart(): Promise<void> {
    logger.info('Clearing entire cart');

    const clearButtonVisible = await this.isElementVisible(this.clearCartButton);
    if (!clearButtonVisible) {
      logger.warn('Clear cart button not found, removing items individually');
      await this.removeAllItems();
      return;
    }

    await this.clickElement(this.clearCartButton, 'Clear Cart button');
    await this.page.waitForTimeout(500);

    logger.info('Cart cleared');
  }

  private async removeAllItems(): Promise<void> {
    const productNames = await this.getCartProductNames();

    for (const productName of productNames) {
      await this.removeItem(productName);
    }

    logger.info('All items removed from cart');
  }

  async verifyProductInCart(productName: string): Promise<boolean> {
    const productNames = await this.getCartProductNames();
    const exists = productNames.includes(productName);

    if (exists) {
      logger.info(`Verified: ${productName} is in cart`);
    } else {
      logger.warn(`Product not found in cart: ${productName}`);
    }

    return exists;
  }

  async getItemPrice(productName: string): Promise<number> {
    logger.debug(`Fetching price of ${productName}`);

    const item = await this.getCartItemByName(productName);
    const priceElement = item.locator('[data-test="product-price"], .product-price, .item-price');
    const priceText = await this.getElementText(priceElement);
    const price = this.parsePrice(priceText);

    logger.info(`${productName} price: ${price}`);
    return price;
  }

  async getItemQuantity(productName: string): Promise<number> {
    logger.debug(`Fetching quantity of ${productName}`);

    const item = await this.getCartItemByName(productName);
    const quantityInput = item.locator(
      'input[data-test="quantity"], input[name="quantity"], input[type="number"]'
    );
    const quantityValue = await quantityInput.inputValue();
    const quantity = parseInt(quantityValue, 10);

    logger.info(`${productName} quantity: ${quantity}`);
    return quantity;
  }
}
