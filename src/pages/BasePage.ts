import { Page, Locator } from '@playwright/test';
import { logger } from '../utils/logger';
import { WaitHelpers } from '../utils/waitHelpers';

export abstract class BasePage {
  protected abstract readonly pageUrl: string;
  protected abstract readonly pageTitleText?: string;

  constructor(protected readonly page: Page) {
    logger.debug(`${this.constructor.name} initialized`);
  }

  async navigate(): Promise<void> {
    logger.info(`Navigating to: ${this.pageUrl}`);
    await this.page.goto(this.pageUrl);
    await this.waitForPageLoad();
    await this.verifyPageUrl();
    logger.info(`${this.constructor.name} loaded successfully`);
  }

  async waitForPageLoad(): Promise<void> {
    logger.debug(`Waiting for ${this.constructor.name} to load`);

    await this.page.waitForLoadState('domcontentloaded');
    await WaitHelpers.waitForNetworkIdle(this.page);

    if (this.pageTitleText) {
      await this.page.waitForFunction(
        (expectedTitle) => document.title.includes(expectedTitle),
        this.pageTitleText,
        { timeout: 5000 }
      );
    }

    logger.debug(`${this.constructor.name} fully loaded`);
  }

  async verifyPageUrl(): Promise<void> {
    const currentUrl = this.page.url();
    if (!currentUrl.includes(this.pageUrl)) {
      const errorMsg = `URL mismatch! Expected to contain: ${this.pageUrl}, Got: ${currentUrl}`;
      logger.error(errorMsg);
      throw new Error(errorMsg);
    }
    logger.debug(`URL verified: ${currentUrl}`);
  }

  getUrl(): string {
    return this.page.url();
  }

  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  async takeScreenshot(screenshotName: string): Promise<Buffer> {
    const timestamp = Date.now();
    const fullName = `${this.constructor.name}-${screenshotName}-${timestamp}`;
    logger.info(`Taking screenshot: ${fullName}`);

    const screenshot = await this.page.screenshot({
      path: `screenshots/${fullName}.png`,
      fullPage: true,
    });

    return screenshot;
  }

  async reload(): Promise<void> {
    logger.info(`Reloading ${this.constructor.name}`);
    await this.page.reload();
    await this.waitForPageLoad();
  }

  async goBack(): Promise<void> {
    logger.info('Navigating back');
    await this.page.goBack();
    await this.waitForPageLoad();
  }

  async goForward(): Promise<void> {
    logger.info('Navigating forward');
    await this.page.goForward();
    await this.waitForPageLoad();
  }

  async scrollToElement(locator: Locator): Promise<void> {
    logger.debug('Scrolling to element');
    await locator.scrollIntoViewIfNeeded();
  }

  async scrollToTop(): Promise<void> {
    logger.debug('Scrolling to top');
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom(): Promise<void> {
    logger.debug('Scrolling to bottom');
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async waitForElement(locator: Locator, timeout: number = 10000): Promise<void> {
    logger.debug('Waiting for element to be visible');
    await locator.waitFor({ state: 'visible', timeout });
  }

  async waitForElementToHide(locator: Locator, timeout: number = 10000): Promise<void> {
    logger.debug('Waiting for element to be hidden');
    await locator.waitFor({ state: 'hidden', timeout });
  }

  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }

  async getElementText(locator: Locator): Promise<string> {
    const text = await locator.textContent();
    return text?.trim() || '';
  }

  async clickElement(locator: Locator, description?: string): Promise<void> {
    logger.debug(`Clicking element: ${description || 'unnamed'}`);
    await locator.click();
  }

  async fillField(locator: Locator, value: string, description?: string): Promise<void> {
    logger.debug(`Filling field: ${description || 'unnamed'} with: ${value}`);
    await locator.fill(value);
  }

  async selectDropdownOption(locator: Locator, value: string, description?: string): Promise<void> {
    logger.debug(`Selecting dropdown option: ${value}`);
    await locator.selectOption(value);
  }

  async check(locator: Locator, description?: string): Promise<void> {
    logger.debug(`Checking element: ${description || 'unnamed'}`);
    await locator.check();
  }

  async uncheck(locator: Locator, description?: string): Promise<void> {
    logger.debug(`Unchecking element: ${description || 'unnamed'}`);
    await locator.uncheck();
  }

  async pressKey(key: string): Promise<void> {
    logger.debug(`Pressing key: ${key}`);
    await this.page.keyboard.press(key);
  }

  async waitForNavigation(action: () => Promise<void>): Promise<void> {
    logger.debug('Performing action with navigation wait');
    await Promise.all([this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }), action()]);
    await this.waitForPageLoad();
  }

  async acceptDialog(): Promise<void> {
    logger.debug('Setting up dialog handler to accept');
    this.page.once('dialog', async (dialog) => {
      logger.info(`Dialog appeared: ${dialog.message()}`);
      await dialog.accept();
    });
  }

  async dismissDialog(): Promise<void> {
    logger.debug('Setting up dialog handler to dismiss');
    this.page.once('dialog', async (dialog) => {
      logger.info(`Dialog appeared: ${dialog.message()}`);
      await dialog.dismiss();
    });
  }
}
