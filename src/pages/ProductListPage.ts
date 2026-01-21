import { Locator, expect } from '@playwright/test';
import { ProductCard } from '../components/ProductCard';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

/**
 * PAGE RESPONSIBILITY:
 * - Display list of products
 * - Filter products (via FilterSidebar component)
 * - Sort products
 * - Search products
 * - Navigate to product details
 * - Pagination handling
 */
export class ProductListPage extends BasePage {
  protected readonly pageUrl = '/';
  protected readonly pageTitleText = 'Products';
  readonly productCards: Locator;
  readonly productNames: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly sortDropdown: Locator;
  private readonly noResultsMessage: Locator;
  private readonly loadingSpinner: Locator;
  private readonly paginationNext: Locator;
  private readonly paginationPrevious: Locator;
  private readonly paginationPages: Locator;

  constructor(page: any) {
    super(page);

    this.productCards = this.page.locator("[data-test^='product']");
    this.productNames = this.page.getByTestId('product-name');

    this.searchInput = this.page.locator(
      'input[data-test="search"], input[name="search"], input[placeholder*="Search"]'
    );
    this.searchButton = this.page.locator(
      'button[data-test="search-button"], button:has-text("Search")'
    );
    this.sortDropdown = this.page.locator('select[data-test="sort"], select[name="sort"], #sort');
    this.noResultsMessage = this.page.locator(
      '[data-test="no-results"], .no-results, p:has-text("No products found")'
    );
    this.loadingSpinner = this.page.locator('[data-test="loading"], .loading, .spinner');
    this.paginationNext = this.page.locator('a[data-test="next-page"], button:has-text("Next")');
    this.paginationPrevious = this.page.locator(
      'a[data-test="previous-page"], button:has-text("Previous")'
    );
    this.paginationPages = this.page.locator('[data-test="pagination"] a, .pagination a');

    logger.debug('ProductListPage initialized');
  }

  async open(): Promise<void> {
    await this.navigate();
  }

  async waitUntilLoaded(): Promise<void> {
    logger.debug('Waiting for product list to load');

    // Wait for loading spinner to disappear
    const spinnerVisible = await this.isElementVisible(this.loadingSpinner);
    if (spinnerVisible) {
      await this.waitForElementToHide(this.loadingSpinner);
    }

    // Wait for first product to be visible
    await expect(this.productNames.first()).toBeVisible();

    logger.info('Product list loaded');
  }

  getFirstProduct(): ProductCard {
    logger.debug('Getting first product card');
    return new ProductCard(this.productCards.first());
  }

  getProductByIndex(index: number): ProductCard {
    logger.debug(`Getting product card at index: ${index}`);
    return new ProductCard(this.productCards.nth(index));
  }

  getProductByName(productName: string): ProductCard {
    logger.debug(`Getting product card by name: ${productName}`);
    const productCard = this.productCards.filter({ hasText: productName });
    return new ProductCard(productCard.first());
  }

  async getProductCount(): Promise<number> {
    const count = await this.productCards.count();
    logger.info(`${count} products displayed`);
    return count;
  }

  async getAllProductNames(): Promise<string[]> {
    const names = await this.productNames.allTextContents();
    const trimmedNames = names.map((n) => n.trim()).filter((n) => n.length > 0);
    logger.info(`Products: ${trimmedNames.join(', ')}`);
    return trimmedNames;
  }

  async searchProducts(query: string): Promise<void> {
    logger.info(`Searching for products: ${query}`);

    await this.fillField(this.searchInput, query, 'Fill search input');
    await this.clickElement(this.searchButton, 'Click search button');

    await this.waitUntilLoaded();

    logger.info('Search completed');
  }

  async sortProducts(sortOption: string): Promise<void> {
    logger.info(`Sorting products by: ${sortOption}`);

    await this.selectDropdownOption(this.sortDropdown, sortOption, 'Select sort option');

    // Wait for products to reload
    await this.page.waitForTimeout(500);
    await this.waitUntilLoaded();

    logger.info('Products sorted');
  }

  async isNoResultsVisible(): Promise<boolean> {
    return await this.isElementVisible(this.noResultsMessage);
  }

  async goToNextPage(): Promise<void> {
    logger.info('Navigating to next page');

    await this.clickElement(this.paginationNext, 'Next page button');
    await this.waitUntilLoaded();

    logger.info('Navigated to next page');
  }

  async goToPreviousPage(): Promise<void> {
    logger.info('Navigating to previous page');

    await this.clickElement(this.paginationPrevious, 'Previous page button');
    await this.waitUntilLoaded();

    logger.info('Navigated to previous page');
  }

  async goToPage(pageNumber: number): Promise<void> {
    logger.info(`Navigating to page: ${pageNumber}`);

    const pageLink = this.paginationPages.filter({ hasText: pageNumber.toString() });
    await this.clickElement(pageLink, `Page ${pageNumber} link`);
    await this.waitUntilLoaded();

    logger.info(`Navigated to page ${pageNumber}`);
  }

  async verifyProductsDisplayed(): Promise<void> {
    const count = await this.getProductCount();

    if (count === 0) {
      throw new Error('No products displayed on page');
    }

    logger.info(`Verified: ${count} products displayed`);
  }

  async verifyProductExists(productName: string): Promise<boolean> {
    const productNames = await this.getAllProductNames();
    const exists = productNames.some((name) => name.includes(productName));

    if (exists) {
      logger.info(`Verified: ${productName} exists in product list`);
    } else {
      logger.warn(`Product not found: ${productName}`);
    }

    return exists;
  }
}
