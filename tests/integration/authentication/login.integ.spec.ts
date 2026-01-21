import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../src/pages/LoginPage';
import { TestDataGenerator } from '../../../src/utils/testData';

test.describe(
  '@integration @authentication Login Tests',
  {
    annotation: [{ type: 'feature', description: 'Authentication' }],
  },
  () => {
    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
      loginPage = new LoginPage(page);
    });

    test(
      '@smoke login page loads correctly',
      {
        annotation: [{ type: 'requirement', description: 'US-001: Successful login' }],
      },
      async ({ page }) => {
        await loginPage.navigate();
        await loginPage.waitForPageLoad();

        await expect(page).toHaveURL(/.*login/i);
      }
    );

    test(
      '@regression login with valid credentials via API registration',
      {
        annotation: [{ type: 'requirement', description: 'US-001: Successful login' }],
      },
      async ({ page, request }) => {
        const testUser = TestDataGenerator.generateUser();

        // Register user via API first
        const registerResponse = await request.post(
          'https://api.practicesoftwaretesting.com/users/register',
          {
            data: {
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
            },
          }
        );

        if (!registerResponse.ok()) {
          test.skip();
          return;
        }

        // Login via UI
        await loginPage.navigate();
        await loginPage.login(testUser.email, testUser.password);

        // Verify redirect away from login page
        await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });
      }
    );

    test(
      '@regression login with invalid password shows error',
      {
        annotation: [
          { type: 'requirement', description: 'US-002: Login with invalid credentials' },
        ],
      },
      async () => {
        await loginPage.navigate();
        await loginPage.login('test@example.com', 'wrongpassword');

        // Wait for error message
        await expect(async () => {
          const hasError = await loginPage.isErrorMessageVisible();
          expect(hasError).toBeTruthy();
        }).toPass({ timeout: 5000 });
      }
    );

    test(
      '@regression login with invalid email format',
      {
        annotation: [
          { type: 'requirement', description: 'US-002: Login with invalid credentials' },
          { type: 'requirement', description: 'US-008: Form validation feedback' },
        ],
      },
      async ({ page }) => {
        await loginPage.navigate();

        // Try to fill invalid email
        await page.fill('input[data-test="email"], input[type="email"]', 'invalid-email');
        await page.fill('input[data-test="password"], input[type="password"]', 'password123');

        // Check for validation or submit and check error
        const emailInput = page.locator('input[data-test="email"], input[type="email"]');
        const isInvalid = await emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid);

        // Either browser validation or form error should appear
        expect(isInvalid || (await loginPage.isErrorMessageVisible())).toBeTruthy();
      }
    );

    test(
      '@smoke forgot password link is accessible',
      {
        annotation: [{ type: 'requirement', description: 'US-001: Successful login' }],
      },
      async ({ page }) => {
        await loginPage.navigate();
        await loginPage.clickForgotPassword();

        // Should navigate to forgot password page
        await expect(page).toHaveURL(/.*forgot|.*reset/i);
      }
    );

    test(
      '@smoke register link is accessible',
      {
        annotation: [{ type: 'requirement', description: 'US-007: User registration' }],
      },
      async ({ page }) => {
        await loginPage.navigate();
        await loginPage.clickRegister();

        // Should navigate to registration page
        await expect(page).toHaveURL(/.*register/i);
      }
    );
  }
);
