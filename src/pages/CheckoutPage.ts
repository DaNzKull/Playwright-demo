import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';
import { ITestUser, ITestCreditCard } from '../utils/testData';

/**
 * CheckoutPage - Complete purchase flow
 *
 * PAGE RESPONSIBILITY:
 * - Fill billing/shipping information
 * - Enter payment details
 * - Review order summary
 * - Place order
 * - Handle validation errors
 * - Navigate to order confirmation
 */
export class CheckoutPage extends BasePage {
  protected readonly pageUrl = '/checkout';
  protected readonly pageTitleText = 'Checkout';

  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly addressInput: Locator;
  private readonly cityInput: Locator;
  private readonly stateInput: Locator;
  private readonly countrySelect: Locator;
  private readonly postcodeInput: Locator;
  private readonly phoneInput: Locator;
  private readonly cardNumberInput: Locator;
  private readonly cardHolderNameInput: Locator;
  private readonly expiryDateInput: Locator;
  private readonly cvvInput: Locator;
  private readonly paymentMethodSelect: Locator;
  private readonly orderSubtotal: Locator;
  private readonly orderShipping: Locator;
  private readonly orderTax: Locator;
  private readonly orderTotal: Locator;
  private readonly orderItems: Locator;
  private readonly placeOrderButton: Locator;
  private readonly backToCartButton: Locator;
  private readonly termsCheckbox: Locator;
  private readonly errorMessage: Locator;
  private readonly fieldErrors: Locator;

  constructor(page: any) {
    super(page);

    // Billing/Shipping fields
    this.firstNameInput = this.page.locator(
      'input[data-test="first-name"], input[name="first_name"], #first-name'
    );
    this.lastNameInput = this.page.locator(
      'input[data-test="last-name"], input[name="last_name"], #last-name'
    );
    this.emailInput = this.page.locator(
      'input[data-test="email"], input[name="email"], input[type="email"]'
    );
    this.addressInput = this.page.locator(
      'input[data-test="address"], input[name="address"], #address, textarea[name="address"]'
    );
    this.cityInput = this.page.locator('input[data-test="city"], input[name="city"], #city');
    this.stateInput = this.page.locator('input[data-test="state"], input[name="state"], #state');
    this.countrySelect = this.page.locator(
      'select[data-test="country"], select[name="country"], #country'
    );
    this.postcodeInput = this.page.locator(
      'input[data-test="postcode"], input[name="postcode"], #postcode'
    );
    this.phoneInput = this.page.locator('input[data-test="phone"], input[name="phone"], #phone');

    // Payment fields
    this.cardNumberInput = this.page.locator(
      'input[data-test="card-number"], input[name="card_number"], #card-number'
    );
    this.cardHolderNameInput = this.page.locator(
      'input[data-test="card-holder"], input[name="card_holder"], #card-holder'
    );
    this.expiryDateInput = this.page.locator(
      'input[data-test="expiry-date"], input[name="expiry_date"], #expiry-date'
    );
    this.cvvInput = this.page.locator('input[data-test="cvv"], input[name="cvv"], #cvv');
    this.paymentMethodSelect = this.page.locator(
      'select[data-test="payment-method"], select[name="payment_method"], #payment-method'
    );

    // Order summary
    this.orderSubtotal = this.page.locator(
      '[data-test="order-subtotal"], .order-subtotal, .subtotal'
    );
    this.orderShipping = this.page.locator(
      '[data-test="order-shipping"], .order-shipping, .shipping-cost'
    );
    this.orderTax = this.page.locator('[data-test="order-tax"], .order-tax, .tax');
    this.orderTotal = this.page.locator('[data-test="order-total"], .order-total, .total-price');
    this.orderItems = this.page.locator('[data-test="order-item"], .order-item, .checkout-item');

    // Actions
    this.placeOrderButton = this.page.locator(
      'button[data-test="place-order"], button:has-text("Place Order"), button[type="submit"]'
    );
    this.backToCartButton = this.page.locator(
      'button[data-test="back-to-cart"], a:has-text("Back to Cart")'
    );
    this.termsCheckbox = this.page.locator('input[data-test="terms"], input[name="terms"], #terms');
    this.errorMessage = this.page.locator(
      '[data-test="order-error"], .alert-danger, .error-message'
    );
    this.fieldErrors = this.page.locator('.invalid-feedback, .field-error, .form-error');

    logger.debug('CheckoutPage initialized');
  }

  async fillBillingInformation(userData: ITestUser): Promise<void> {
    logger.info('Filling billing information');

    await this.fillField(this.firstNameInput, userData.firstName, 'Fill first name');
    await this.fillField(this.lastNameInput, userData.lastName, 'Fill last name');
    await this.fillField(this.emailInput, userData.email, 'Fill email');
    await this.fillField(this.addressInput, userData.address || '', 'Fill address');
    await this.fillField(this.cityInput, userData.city || '', 'Fill city');
    await this.fillField(this.stateInput, userData.state || '', 'Fill state');

    if (userData.country) {
      await this.selectDropdownOption(this.countrySelect, userData.country, 'Select country');
    }

    await this.fillField(this.postcodeInput, userData.postcode || '', 'Fill postcode');
    await this.fillField(this.phoneInput, userData.phone || '', 'Fill phone');

    logger.info('Billing information filled');
  }

  async fillPaymentInformation(cardData: ITestCreditCard): Promise<void> {
    logger.info('Filling payment information');

    await this.fillField(this.cardNumberInput, cardData.number, 'Fill card number');
    logger.debug(`Card number filled: ${this.maskCardNumber(cardData.number)}`);

    await this.fillField(this.cardHolderNameInput, cardData.name, 'Fill cardholder name');

    const expiryDate = `${cardData.expiryMonth}/${cardData.expiryYear}`;
    await this.fillField(this.expiryDateInput, expiryDate, 'Fill expiry date');

    await this.fillField(this.cvvInput, cardData.cvv, 'Fill CVV');
    logger.debug('CVV filled (masked for security)');

    logger.info('Payment information filled');
  }

  private maskCardNumber(cardNumber: string): string {
    if (cardNumber.length < 4) return '****';
    const lastFour = cardNumber.slice(-4);
    return `****-****-****-${lastFour}`;
  }

  async selectPaymentMethod(method: string): Promise<void> {
    logger.info(`Selecting payment method: ${method}`);
    await this.selectDropdownOption(this.paymentMethodSelect, method, 'Select payment method');
  }

  async acceptTerms(): Promise<void> {
    logger.info('Accepting terms and conditions');
    await this.check(this.termsCheckbox, 'Terms checkbox');
  }

  async placeOrder(): Promise<void> {
    logger.info('Clicking Place Order button');

    // Click and wait for navigation (order confirmation page)
    await this.waitForNavigation(async () => {
      await this.clickElement(this.placeOrderButton, 'Place Order button');
    });

    logger.info('Order placed, navigated to confirmation');
  }

  async completeCheckout(userData: ITestUser, cardData: ITestCreditCard): Promise<void> {
    await this.fillBillingInformation(userData);
    await this.fillPaymentInformation(cardData);

    // Accept terms if checkbox visible
    const termsVisible = await this.isElementVisible(this.termsCheckbox);
    if (termsVisible) {
      await this.acceptTerms();
    }

    await this.placeOrder();
  }

  async getOrderTotal(): Promise<number> {
    const totalText = await this.getElementText(this.orderTotal);
    const total = this.parsePrice(totalText);
    logger.info(`Order total: ${total}`);
    return total;
  }

  async getOrderSubtotal(): Promise<number> {
    const subtotalText = await this.getElementText(this.orderSubtotal);
    const subtotal = this.parsePrice(subtotalText);
    logger.info(`Order subtotal: ${subtotal}`);
    return subtotal;
  }

  async getShippingCost(): Promise<number> {
    const shippingText = await this.getElementText(this.orderShipping);
    const shipping = this.parsePrice(shippingText);
    logger.info(`Shipping cost: ${shipping}`);
    return shipping;
  }

  async getTaxAmount(): Promise<number> {
    const taxText = await this.getElementText(this.orderTax);
    const tax = this.parsePrice(taxText);
    logger.info(`Tax amount: ${tax}`);
    return tax;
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
    return isNaN(price) ? 0 : price;
  }

  async verifyOrderTotalCalculation(): Promise<void> {
    logger.info('Verifying order total calculation');

    const subtotal = await this.getOrderSubtotal();
    const shipping = await this.getShippingCost();
    const tax = await this.getTaxAmount();
    const total = await this.getOrderTotal();

    const expectedTotal = subtotal + shipping + tax;

    // Allow 0.01 difference for rounding
    const difference = Math.abs(total - expectedTotal);
    if (difference > 0.01) {
      throw new Error(
        `Order total mismatch! Expected: ${expectedTotal.toFixed(2)}, Got: ${total.toFixed(2)}`
      );
    }

    logger.info('Order total calculation verified');
  }

  async getOrderItemNames(): Promise<string[]> {
    const itemLocators = this.orderItems.locator(
      '[data-test="item-name"], .item-name, .product-name'
    );
    const names = await itemLocators.allTextContents();
    const trimmedNames = names.map((n) => n.trim()).filter((n) => n.length > 0);
    logger.info(`Order items: ${trimmedNames.join(', ')}`);
    return trimmedNames;
  }

  async getOrderItemCount(): Promise<number> {
    const count = await this.orderItems.count();
    logger.info(`Order has ${count} items`);
    return count;
  }

  async verifyOrderContainsProduct(productName: string): Promise<boolean> {
    const itemNames = await this.getOrderItemNames();
    const exists = itemNames.some((name) => name.includes(productName));

    if (exists) {
      logger.info(`Verified: ${productName} is in order`);
    } else {
      logger.warn(`Product not found in order: ${productName}`);
    }

    return exists;
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorMessage, 5000);
    const errorText = await this.getElementText(this.errorMessage);
    logger.debug(`Error message: ${errorText}`);
    return errorText;
  }

  async getFieldErrors(): Promise<string[]> {
    await this.waitForElement(this.fieldErrors.first(), 5000);
    const errors = await this.fieldErrors.allTextContents();
    const trimmedErrors = errors.map((e) => e.trim()).filter((e) => e.length > 0);
    logger.debug(`Field errors: ${trimmedErrors.join(', ')}`);
    return trimmedErrors;
  }

  async isErrorMessageVisible(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessage);
  }

  async goBackToCart(): Promise<void> {
    logger.info('Clicking back to cart button');

    await this.waitForNavigation(async () => {
      await this.clickElement(this.backToCartButton, 'Back to Cart button');
    });

    logger.info('Navigated back to cart');
  }
  async isPlaceOrderButtonEnabled(): Promise<boolean> {
    const isDisabled = await this.placeOrderButton.isDisabled();
    const isEnabled = !isDisabled;
    logger.debug(`Place order button enabled: ${isEnabled}`);
    return isEnabled;
  }
}
