import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

/**
 * LoginPage - Handles user authentication UI
 *
 * PAGE RESPONSIBILITY:
 * - User login via email/password
 * - Error message handling
 * - Navigation to/from login page
 * - "Forgot password" link interaction
 * - "Register" link interaction
 */
export class LoginPage extends BasePage {
  protected readonly pageUrl = '/auth/login';
  protected readonly pageTitleText = 'Login';

  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;
  private readonly forgotPasswordLink: Locator;
  private readonly registerLink: Locator;

  constructor(page: any) {
    super(page);

    this.emailInput = this.page.locator('input[data-test="email"], .form-control[type="email"]');
    this.passwordInput = this.page.locator(
      'input[data-test="password"], .form-control[type="password"]'
    );
    this.loginButton = this.page.locator('button[data-test="login-submit"], button[type="submit"]');
    this.errorMessage = this.page.locator(
      '[data-test="login-error"], .alert-danger, .error-message'
    );
    this.forgotPasswordLink = this.page.locator('a:has-text("Forgot"), a[href*="forgot"]');
    this.registerLink = this.page.locator('a:has-text("Register"), a[href*="register"]');

    logger.debug('LoginPage initialized with locators');
  }

  async login(email: string, password: string): Promise<void> {
    logger.info(`Attempting login with email: ${email}`);

    await this.fillField(this.emailInput, email, 'Fill email field');
    await this.fillField(this.passwordInput, password, 'Fill password field');
    await this.waitForNavigation(async () => {
      await this.clickElement(this.loginButton, 'Click login button');
    });

    logger.info('Login form submitted, navigation completed');
  }

  async loginAs(email: string, password: string): Promise<void> {
    await this.navigate();
    await this.login(email, password);
  }

  async verifyLoginSuccess(): Promise<void> {
    logger.info('Verifying login success');

    // Wait for navigation away from login page
    await this.page.waitForURL((url: URL) => !url.pathname.includes('/auth/login'), {
      timeout: 10000,
    });

    // Verify no error message
    const errorVisible = await this.isElementVisible(this.errorMessage);
    if (errorVisible) {
      const errorText = await this.getElementText(this.errorMessage);
      logger.error(`Login failed with error: ${errorText}`);
      throw new Error(`Login failed: ${errorText}`);
    }

    logger.info('Login verified successful');
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorMessage, 5000);
    const errorText = await this.getElementText(this.errorMessage);
    logger.debug(`Error message displayed: ${errorText}`);
    return errorText;
  }

  async isErrorMessageVisible(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessage);
  }

  async clickForgotPassword(): Promise<void> {
    logger.info('Clicking Forgot Password link');
    await this.waitForNavigation(async () => {
      await this.clickElement(this.forgotPasswordLink, 'Forgot Password link');
    });
  }

  async clickRegister(): Promise<void> {
    logger.info('Clicking Register link');
    await this.waitForNavigation(async () => {
      await this.clickElement(this.registerLink, 'Register link');
    });
  }

  async submitWithoutCredentials(): Promise<void> {
    logger.info('Attempting to submit empty login form');
    await this.clickElement(this.loginButton, 'Click login button (no credentials)');
  }

  async clearForm(): Promise<void> {
    logger.debug('Clearing login form fields');
    await this.emailInput.clear();
    await this.passwordInput.clear();
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    const isDisabled = await this.loginButton.isDisabled();
    return !isDisabled;
  }
}
