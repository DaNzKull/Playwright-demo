import { test as base } from './base.fixture';
import { Page } from '@playwright/test';
import { TestDataGenerator } from '../utils/testData';

type AuthFixtures = {
  testUser: ReturnType<typeof TestDataGenerator.generateUser>;
  authToken: string;
  authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({
  testUser: async ({}, use) => {
    const user = TestDataGenerator.generateUser();
    await use(user);
  },

  authToken: async ({ userApi, testUser, testLogger }, use) => {
    testLogger.info('Creating authenticated user via API');

    testLogger.step('Registering user', { email: testUser.email });
    const registerResponse = await userApi.registerUser({
      first_name: testUser.firstName,
      last_name: testUser.lastName,
      email: testUser.email,
      password: testUser.password,
      address: testUser.address,
      city: testUser.city,
      state: testUser.state,
      country: testUser.country,
      postcode: testUser.postcode,
      phone: testUser.phone,
    });

    if (!registerResponse.ok()) {
      const error = await registerResponse.text();
      throw new Error(`User registration failed: ${error}`);
    }

    testLogger.info('User registered successfully');

    testLogger.step('Logging in user');
    const loginResponse = await userApi.loginUser({
      email: testUser.email,
      password: testUser.password,
    });

    if (!loginResponse.ok()) {
      const error = await loginResponse.text();
      throw new Error(`User login failed: ${error}`);
    }

    const { access_token } = await loginResponse.json();
    testLogger.info('User logged in successfully', { tokenLength: access_token.length });

    await use(access_token);

    testLogger.debug('Auth token fixture cleanup (no-op)');
  },

  authenticatedPage: async ({ page, authToken, testLogger }, use) => {
    testLogger.info('Setting up authenticated page');

    // Navigate to base URL (required before localStorage access)
    await page.goto('/');

    // INJECT AUTH TOKEN
    testLogger.step('Injecting auth token into localStorage');
    await page.evaluate((token) => {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('access_token', token);
    }, authToken);

    testLogger.info('Auth token injected, page is authenticated');

    await use(page);

    testLogger.debug('Authenticated page cleanup');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  },
});

export { expect } from '@playwright/test';
