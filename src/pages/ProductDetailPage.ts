import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

/**
 * PAGE RESPONSIBILITY:
 * - View product details
 * - Select product options (size, color, quantity)
 * - Add product to cart
 * - View product images
 * - Navigate back to product list
 */
export class ProductDetailPage extends BasePage {
  protected readonly pageUrl = '/product';
  protected readonly pageTitleText = undefined;

  private readonly productName: Locator;
  private readonly productPrice: Locator;
  private readonly productDescription: Locator;
  private readonly productImage: Locator;
  private readonly productImageGallery: Locator;
  private readonly quantityInput: Locator;
  private readonly increaseQuantityButton: Locator;
  private readonly decreaseQuantityButton: Locator;
  private readonly addToCartButton: Locator;
  private readonly inStockLabel: Locator;
  private readonly outOfStockLabel: Locator;
  private readonly productBrand: Locator;
  private readonly productCategory: Locator;
  private readonly backToProductsLink: Locator;
  private readonly productSKU: Locator;
  private readonly successMessage: Locator;

  constructor(page: any) {
    super(page);

    this.productName = this.page.locator(
      '[data-test="product-name"], .product-name, h1.product-title'
    );
    this.productPrice = this.page.locator('[data-test="product-price"], .product-price, .price');
    this.productDescription = this.page.locator(
      '[data-test="product-description"], .product-description, .description'
    );
    this.productImage = this.page.locator(
      '[data-test="product-image"], .product-image, img.main-image'
    );
    this.productImageGallery = this.page.locator(
      '[data-test="image-gallery"] img, .gallery img, .thumbnail'
    );
    this.quantityInput = this.page.locator(
      'input[data-test="quantity"], input[name="quantity"], input[type="number"]'
    );
    this.increaseQuantityButton = this.page.locator(
      'button[data-test="increase-quantity"], button.qty-increase, button:has-text("+")'
    );
    this.decreaseQuantityButton = this.page.locator(
      'button[data-test="decrease-quantity"], button.qty-decrease, button:has-text("-")'
    );
    this.addToCartButton = this.page.locator(
      'button[data-test="add-to-cart"], button:has-text("Add to Cart"), .btn-add-cart'
    );
    this.inStockLabel = this.page.locator(
      '[data-test="in-stock"], .in-stock, .stock-status:has-text("In Stock")'
    );
    this.outOfStockLabel = this.page.locator(
      '[data-test="out-of-stock"], .out-of-stock, .stock-status:has-text("Out of Stock")'
    );
    this.productBrand = this.page.locator('[data-test="product-brand"], .product-brand, .brand');
    this.productCategory = this.page.locator(
      '[data-test="product-category"], .product-category, .category'
    );
    this.backToProductsLink = this.page.locator(
      'a[data-test="back-to-products"], a:has-text("Back"), .breadcrumb a'
    );
    this.productSKU = this.page.locator('[data-test="product-sku"], .product-sku, .sku');
    this.successMessage = this.page.locator(
      '[data-test="add-to-cart-success"], .alert-success, .success-message'
    );

    logger.debug('ProductDetailPage initialized');
  }

  async navigateToProduct(productId: string): Promise<void> {
    logger.info(`Navigating to product: ${productId}`);
    const productUrl = `${this.pageUrl}/${productId}`;
    await this.page.goto(productUrl);
    await this.waitForPageLoad();
    logger.info('Product detail page loaded');
  }

  async getProductName(): Promise<string> {
    const name = await this.getElementText(this.productName);
    logger.debug(`Product name: ${name}`);
    return name;
  }

  async getProductPrice(): Promise<number> {
    const priceText = await this.getElementText(this.productPrice);
    const price = this.parsePrice(priceText);
    logger.debug(`Product price: ${price}`);
    return price;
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

  async getProductDescription(): Promise<string> {
    const description = await this.getElementText(this.productDescription);
    logger.debug(`Product description: ${description.substring(0, 50)}...`);
    return description;
  }

  async isInStock(): Promise<boolean> {
    const inStock = await this.isElementVisible(this.inStockLabel);
    const outOfStock = await this.isElementVisible(this.outOfStockLabel);

    if (inStock) {
      logger.info('Product is IN STOCK');
      return true;
    }

    if (outOfStock) {
      logger.info('Product is OUT OF STOCK');
      return false;
    }
    logger.warn('Stock status not found, assuming in stock');
    return true;
  }

  async selectQuantity(quantity: number): Promise<void> {
    logger.info(`Setting quantity to: ${quantity}`);

    const inputVisible = await this.isElementVisible(this.quantityInput);
    if (inputVisible) {
      await this.quantityInput.clear();
      await this.quantityInput.fill(quantity.toString());
      logger.debug('Quantity set via input field');
      return;
    }

    for (let i = 1; i < quantity; i++) {
      await this.clickElement(this.increaseQuantityButton, 'Increase quantity');
    }
  }

  async increaseQuantity(): Promise<void> {
    await this.clickElement(this.increaseQuantityButton, 'Increase quantity by 1');
  }

  async decreaseQuantity(): Promise<void> {
    await this.clickElement(this.decreaseQuantityButton, 'Decrease quantity by 1');
  }

  async getQuantity(): Promise<number> {
    const quantityValue = await this.quantityInput.inputValue();
    const quantity = parseInt(quantityValue, 10);
    logger.debug(`Current quantity: ${quantity}`);
    return quantity;
  }

  async addToCart(): Promise<void> {
    logger.info('Clicking Add to Cart button');

    await this.clickElement(this.addToCartButton, 'Add to Cart button');

    // Wait for success message or cart update
    await this.page.waitForTimeout(500);

    // Check if success message appears
    const successVisible = await this.isElementVisible(this.successMessage);
    if (successVisible) {
      const message = await this.getElementText(this.successMessage);
      logger.info(`Add to cart success: ${message}`);
    } else {
      logger.info('Product added to cart (no explicit success message)');
    }
  }

  async verifyAddToCartSuccess(): Promise<void> {
    await this.waitForElement(this.successMessage, 5000);
    const message = await this.getElementText(this.successMessage);
    logger.info(`Success message verified: ${message}`);
  }

  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.selectQuantity(quantity);
    await this.addToCart();
  }

  async getProductBrand(): Promise<string> {
    const brand = await this.getElementText(this.productBrand);
    logger.debug(`Product brand: ${brand}`);
    return brand;
  }

  async getProductCategory(): Promise<string> {
    const category = await this.getElementText(this.productCategory);
    logger.debug(`Product category: ${category}`);
    return category;
  }

  async getProductSKU(): Promise<string> {
    const sku = await this.getElementText(this.productSKU);
    logger.debug(`Product SKU: ${sku}`);
    return sku;
  }

  async clickProductImage(): Promise<void> {
    logger.info('Clicking main product image');
    await this.clickElement(this.productImage, 'Main product image');
  }

  async clickThumbnailImage(index: number): Promise<void> {
    logger.info(`Clicking thumbnail ${index}`);
    const thumbnail = this.productImageGallery.nth(index);
    await this.clickElement(thumbnail, `Thumbnail ${index}`);
  }

  async getImageCount(): Promise<number> {
    const count = await this.productImageGallery.count();
    logger.debug(`Product has ${count} images`);
    return count;
  }

  async goBackToProducts(): Promise<void> {
    logger.info('Clicking back to products link');

    await this.waitForNavigation(async () => {
      await this.clickElement(this.backToProductsLink, 'Back to products link');
    });

    logger.info('Navigated back to product list');
  }

  async isAddToCartEnabled(): Promise<boolean> {
    const isDisabled = await this.addToCartButton.isDisabled();
    const isEnabled = !isDisabled;
    logger.debug(`Add to cart button enabled: ${isEnabled}`);
    return isEnabled;
  }

  async verifyProductDetails(expected: {
    name?: string;
    price?: number;
    brand?: string;
    category?: string;
    inStock?: boolean;
  }): Promise<void> {
    logger.info('Verifying product details');

    if (expected.name) {
      const actualName = await this.getProductName();
      if (actualName !== expected.name) {
        throw new Error(`Name mismatch: expected "${expected.name}", got "${actualName}"`);
      }
    }

    if (expected.price !== undefined) {
      const actualPrice = await this.getProductPrice();
      if (actualPrice !== expected.price) {
        throw new Error(`Price mismatch: expected ${expected.price}, got ${actualPrice}`);
      }
    }

    if (expected.brand) {
      const actualBrand = await this.getProductBrand();
      if (actualBrand !== expected.brand) {
        throw new Error(`Brand mismatch: expected "${expected.brand}", got "${actualBrand}"`);
      }
    }

    if (expected.category) {
      const actualCategory = await this.getProductCategory();
      if (actualCategory !== expected.category) {
        throw new Error(
          `Category mismatch: expected "${expected.category}", got "${actualCategory}"`
        );
      }
    }

    if (expected.inStock !== undefined) {
      const actualInStock = await this.isInStock();
      if (actualInStock !== expected.inStock) {
        throw new Error(
          `Stock status mismatch: expected ${expected.inStock}, got ${actualInStock}`
        );
      }
    }

    logger.info('Product details verified successfully');
  }
}
