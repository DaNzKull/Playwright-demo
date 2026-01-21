import { Page, Locator, Response } from '@playwright/test';
import { logger } from './logger';

export class WaitHelpers {
  static async waitForElementToDisappear(
    locator: Locator,
    timeout: number = 10000
  ): Promise<void> {
    logger.debug('Waiting for element to disappear', { timeout });
    await locator.waitFor({ state: 'hidden', timeout });
  }

  static async waitForElementToAppear(locator: Locator, timeout: number = 10000): Promise<void> {
    logger.debug('Waiting for element to appear', { timeout });
    await locator.waitFor({ state: 'visible', timeout });
  }

  static async waitForNetworkIdle(page: Page, timeout: number = 5000): Promise<void> {
    logger.debug('Waiting for network idle', { timeout });
    await page.waitForLoadState('networkidle', { timeout });
  }

  static async waitForApiResponse(
    page: Page,
    urlPattern: string | RegExp,
    timeout: number = 30000
  ): Promise<Response> {
    logger.debug('Waiting for API response', { urlPattern, timeout });
    const response = await page.waitForResponse(
      (resp) => {
        const url = resp.url();
        if (typeof urlPattern === 'string') {
          return url.includes(urlPattern);
        }
        return urlPattern.test(url);
      },
      { timeout }
    );
    return response;
  }

  static async waitForApiResponseAndGetJson(
    page: Page,
    urlPattern: string | RegExp,
    timeout: number = 30000
  ): Promise<any> {
    const response = await this.waitForApiResponse(page, urlPattern, timeout);
    return response.json();
  }

  static async waitForCondition(
    condition: () => Promise<boolean>,
    timeout: number = 10000,
    interval: number = 500
  ): Promise<void> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      if (await condition()) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, interval));
    }
    throw new Error(`Condition not met within ${timeout}ms`);
  }
}
