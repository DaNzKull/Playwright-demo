import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';
import { ITestUser } from '../utils/testData';

/**
 * PAGE RESPONSIBILITY:
 * - Fill registration form fields
 * - Submit registration
 * - Validate registration success/failure
 * - Handle validation errors
 * - Navigate to login page
 */

export class RegistrationPage extends BasePage {
  protected readonly pageUrl = '/auth/register';
  protected readonly pageTitleText = 'Register';
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly addressInput: Locator;
  private readonly cityInput: Locator;
  private readonly stateInput: Locator;
  private readonly countrySelect: Locator;
  private readonly postcodeInput: Locator;
  private readonly phoneInput: Locator;
  private readonly registerButton: Locator;
  private readonly successMessage: Locator;
  private readonly errorMessage: Locator;
  private readonly fieldErrors: Locator;
  private readonly loginLink: Locator;

  constructor(page: any) {
    super(page);

    this.firstNameInput = this.page.locator(
      'input[data-test="first-name"], input[name="first_name"], #first-name'
    );
    this.lastNameInput = this.page.locator(
      'input[data-test="last-name"], input[name="last_name"], #last-name'
    );
    this.emailInput = this.page.locator(
      'input[data-test="email"], input[name="email"], input[type="email"]'
    );
    this.passwordInput = this.page.locator(
      'input[data-test="password"], input[name="password"], input[type="password"]'
    );
    this.addressInput = this.page.locator(
      'input[data-test="address"], input[name="address"], #address'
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
    this.registerButton = this.page.locator(
      'button[data-test="register-submit"], button[type="submit"]'
    );
    this.successMessage = this.page.locator(
      '[data-test="register-success"], .alert-success, .success-message'
    );
    this.errorMessage = this.page.locator(
      '[data-test="register-error"], .alert-danger, .error-message'
    );
    this.fieldErrors = this.page.locator('.invalid-feedback, .field-error, .form-error');
    this.loginLink = this.page.locator('a:has-text("Login"), a[href*="login"]');

    logger.debug('RegistrationPage initialized with locators');
  }

  async registerUser(userData: ITestUser): Promise<void> {
    logger.info(`Registering user with email: ${userData.email}`);

    // Fill required fields
    await this.fillField(this.firstNameInput, userData.firstName, 'Fill first name');
    await this.fillField(this.lastNameInput, userData.lastName, 'Fill last name');
    await this.fillField(this.emailInput, userData.email, 'Fill email');
    await this.fillField(this.passwordInput, userData.password, 'Fill password');

    // Fill optional fields if provided
    if (userData.address) {
      await this.fillField(this.addressInput, userData.address, 'Fill address');
    }
    if (userData.city) {
      await this.fillField(this.cityInput, userData.city, 'Fill city');
    }
    if (userData.state) {
      await this.fillField(this.stateInput, userData.state, 'Fill state');
    }
    if (userData.country) {
      await this.selectDropdownOption(this.countrySelect, userData.country, 'Select country');
    }
    if (userData.postcode) {
      await this.fillField(this.postcodeInput, userData.postcode, 'Fill postcode');
    }
    if (userData.phone) {
      await this.fillField(this.phoneInput, userData.phone, 'Fill phone');
    }

    // Submit form
    await this.clickElement(this.registerButton, 'Click register button');

    logger.info('Registration form submitted');
  }

  async registerWithRequiredFields(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Promise<void> {
    logger.info(`Registering user with minimal data: ${email}`);

    await this.fillField(this.firstNameInput, firstName, 'Fill first name');
    await this.fillField(this.lastNameInput, lastName, 'Fill last name');
    await this.fillField(this.emailInput, email, 'Fill email');
    await this.fillField(this.passwordInput, password, 'Fill password');

    await this.clickElement(this.registerButton, 'Click register button');
  }

  async registerAs(userData: ITestUser): Promise<void> {
    await this.navigate();
    await this.registerUser(userData);
  }

  async verifyRegistrationSuccess(): Promise<void> {
    logger.info('Verifying registration success');

    // Check for success message first
    const successVisible = await this.isElementVisible(this.successMessage);
    if (successVisible) {
      const successText = await this.getElementText(this.successMessage);
      logger.info(`Registration success: ${successText}`);
      return;
    }

    // Check if redirected away from register page
    const currentUrl = this.getUrl();
    if (!currentUrl.includes('/auth/register')) {
      logger.info(`Registration successful, redirected to: ${currentUrl}`);
      return;
    }

    // Check for no error message
    const errorVisible = await this.isElementVisible(this.errorMessage);
    if (!errorVisible) {
      logger.info('Registration verified successful (no error message)');
      return;
    }

    // If we reach here, registration likely failed
    const errorText = await this.getElementText(this.errorMessage);
    logger.error(`Registration failed with error: ${errorText}`);
    throw new Error(`Registration failed: ${errorText}`);
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorMessage, 5000);
    const errorText = await this.getElementText(this.errorMessage);
    logger.debug(`Error message displayed: ${errorText}`);
    return errorText;
  }

  async getFieldErrors(): Promise<string[]> {
    await this.waitForElement(this.fieldErrors.first(), 5000);
    const errors = await this.fieldErrors.allTextContents();
    const trimmedErrors = errors.map((e) => e.trim()).filter((e) => e.length > 0);
    logger.debug(`Field errors found: ${trimmedErrors.join(', ')}`);
    return trimmedErrors;
  }
  async isErrorMessageVisible(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessage);
  }

  async clickLogin(): Promise<void> {
    logger.info('Clicking Login link');
    await this.waitForNavigation(async () => {
      await this.clickElement(this.loginLink, 'Login link');
    });
  }

  async submitWithoutData(): Promise<void> {
    logger.info('Attempting to submit empty registration form');
    await this.clickElement(this.registerButton, 'Click register button (no data)');
  }

  async fillSpecificField(fieldName: keyof ITestUser, value: string): Promise<void> {
    const fieldMap: Record<string, Locator> = {
      firstName: this.firstNameInput,
      lastName: this.lastNameInput,
      email: this.emailInput,
      password: this.passwordInput,
      address: this.addressInput,
      city: this.cityInput,
      state: this.stateInput,
      postcode: this.postcodeInput,
      phone: this.phoneInput,
    };

    const locator = fieldMap[fieldName];
    if (locator) {
      await this.fillField(locator, value, `Fill ${fieldName}`);
    } else {
      logger.warn(`Unknown field: ${fieldName}`);
    }
  }

  async isRegisterButtonEnabled(): Promise<boolean> {
    const isDisabled = await this.registerButton.isDisabled();
    return !isDisabled;
  }

  async clearForm(): Promise<void> {
    logger.debug('Clearing all registration form fields');
    await this.firstNameInput.clear();
    await this.lastNameInput.clear();
    await this.emailInput.clear();
    await this.passwordInput.clear();
    await this.addressInput.clear();
    await this.cityInput.clear();
    await this.stateInput.clear();
    await this.postcodeInput.clear();
    await this.phoneInput.clear();
  }
}
