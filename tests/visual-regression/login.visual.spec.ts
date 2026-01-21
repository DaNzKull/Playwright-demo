import { test, expect } from '../../src/fixtures/visual.fixture';
import { LoginPage } from '../../src/pages/LoginPage';

test.describe('Login Page Visual Regression @visual @auth', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push(
      { type: 'epic', description: 'Visual Regression' },
      { type: 'feature', description: 'Authentication UI' },
      { type: 'story', description: 'Login Page Layout' },
      { type: 'severity', description: 'critical' }
    );
  });

  test('should match baseline screenshot of login page - initial state', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Testing login page initial state');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500); // Wait animations

    testLogger.step('Taking login page screenshot');

    const result = await visualTester.compareScreenshot(page, 'login-page-initial', {
      fullPage: true,
      threshold: 0.1,
    });

    expect(
      result.match,
      `Login page visual mismatch! ${result.diffPercentage.toFixed(2)}% different`
    ).toBe(true);

    testLogger.info('Login page initial state comparison completed');
  });

  test('should match baseline screenshot of login form area', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Testing login form area');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await page.waitForLoadState('networkidle');

    testLogger.step('Taking form area screenshot');

    // Clip to form area only (center of page)
    const result = await visualTester.compareScreenshot(page, 'login-form-area', {
      fullPage: false,
      clip: { x: 400, y: 200, width: 480, height: 400 },
      threshold: 0.1,
    });

    expect(result.match, `Login form area mismatch!`).toBe(true);

    testLogger.info('Login form area comparison completed');
  });

  test('should match baseline screenshot with filled fields (no errors)', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Testing login page with filled fields');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    // Fill form fields (but don't submit)
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');

    // Click outside to remove focus
    await page.click('body');
    await page.waitForTimeout(300);

    testLogger.step('Taking screenshot with filled fields');

    const result = await visualTester.compareScreenshot(page, 'login-page-filled', {
      fullPage: true,
      threshold: 0.1,
    });

    expect(result.match, `Filled login form mismatch!`).toBe(true);

    testLogger.info('Filled form comparison completed');
  });

  test('should match baseline on mobile viewport @responsive', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Testing login page on mobile viewport');

    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    testLogger.step('Taking mobile screenshot');

    const result = await visualTester.compareScreenshot(page, 'login-page-mobile-375x667', {
      fullPage: true,
      threshold: 0.15, // Slightly higher threshold for mobile rendering
    });

    expect(result.match, `Mobile login page mismatch!`).toBe(true);

    testLogger.info('Mobile login page comparison completed');
  });

  test('should match baseline on tablet viewport @responsive', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Testing login page on tablet viewport');

    await page.setViewportSize({ width: 768, height: 1024 });

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    testLogger.step('Taking tablet screenshot');

    const result = await visualTester.compareScreenshot(page, 'login-page-tablet-768x1024', {
      fullPage: true,
      threshold: 0.15,
    });

    expect(result.match, `Tablet login page mismatch!`).toBe(true);

    testLogger.info('Tablet login page comparison completed');
  });

  test('should validate login button states', async ({ page, visualTester, testLogger }) => {
    testLogger.info('Testing login button states');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    // Test 1: Button in initial state (possibly disabled)
    testLogger.step('Screenshot: Button initial state');
    let result = await visualTester.compareScreenshot(page, 'login-button-initial', {
      fullPage: false,
      clip: { x: 400, y: 450, width: 480, height: 60 }, // Button area
      threshold: 0.1,
    });
    expect(result.match).toBe(true);

    // Test 2: Fill form to enable button
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.waitForTimeout(200);

    testLogger.step('Screenshot: Button enabled state');
    result = await visualTester.compareScreenshot(page, 'login-button-enabled', {
      fullPage: false,
      clip: { x: 400, y: 450, width: 480, height: 60 },
      threshold: 0.1,
    });
    expect(result.match).toBe(true);

    // Test 3: Hover state
    await page.hover('button[type="submit"]');
    await page.waitForTimeout(200);

    testLogger.step('Screenshot: Button hover state');
    result = await visualTester.compareScreenshot(page, 'login-button-hover', {
      fullPage: false,
      clip: { x: 400, y: 450, width: 480, height: 60 },
      threshold: 0.2, // Higher threshold for hover animations
    });
    expect(result.match).toBe(true);

    testLogger.info('Button states validation completed');
  });
});
