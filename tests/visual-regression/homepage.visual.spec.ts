import { test, expect } from '../../src/fixtures/visual.fixture';
import { ProductListPage } from '../../src/pages/ProductListPage';

test.describe('Homepage Visual Regression @visual', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push(
      { type: 'epic', description: 'Visual Regression' },
      { type: 'feature', description: 'Homepage UI' },
      { type: 'severity', description: 'normal' }
    );
  });

  test('should match baseline screenshot of full homepage', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Starting homepage full page visual test');

    // Arrange: Navigate to homepage
    const productListPage = new ProductListPage(page);
    await productListPage.navigate();
    await productListPage.waitUntilLoaded();

    testLogger.step('Homepage loaded, taking screenshot');

    // Act & Assert: Compare screenshot with baseline
    const result = await visualTester.compareScreenshot(page, 'homepage-full-page', {
      fullPage: true,
      threshold: 0.1, // Allow 0.1% difference (anti-aliasing, font rendering)
    });

    // Assert: Screenshot should match baseline
    expect(
      result.match,
      `Visual mismatch detected! ${result.diffPercentage.toFixed(2)}% different. Check: tests/visual-regression/diffs/homepage-full-page-diff.png`
    ).toBe(true);

    testLogger.info(
      `Screenshot comparison: ${result.match ? 'PASSED' : 'FAILED'} (${result.diffPixels} pixels different, ${result.diffPercentage.toFixed(2)}%)`
    );
  });

  test('should match baseline screenshot of homepage header', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Starting homepage header visual test');

    const productListPage = new ProductListPage(page);
    await productListPage.navigate();
    await productListPage.waitUntilLoaded();

    testLogger.step('Taking header screenshot');

    // Clip to header area only
    const result = await visualTester.compareScreenshot(page, 'homepage-header', {
      fullPage: false,
      clip: { x: 0, y: 0, width: 1280, height: 100 }, // Header area
      threshold: 0.1,
    });

    expect(result.match, `Header visual mismatch! ${result.diffPercentage.toFixed(2)}% different`).toBe(
      true
    );

    testLogger.info('Header screenshot comparison completed');
  });

  test('should match baseline screenshot of product grid', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Starting product grid visual test');

    const productListPage = new ProductListPage(page);
    await productListPage.navigate();
    await productListPage.waitUntilLoaded();

    // Scroll to product grid (skip header/banner)
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(500); // Wait for scroll animation

    testLogger.step('Taking product grid screenshot');

    const result = await visualTester.compareScreenshot(page, 'homepage-product-grid', {
      fullPage: false,
      clip: { x: 0, y: 300, width: 1280, height: 800 }, // Product grid area
      threshold: 0.2, // Higher threshold for dynamic product images
    });

    expect(
      result.match,
      `Product grid visual mismatch! ${result.diffPercentage.toFixed(2)}% different`
    ).toBe(true);

    testLogger.info('Product grid comparison completed');
  });

  test('should match baseline on different viewport sizes @responsive', async ({
    page,
    visualTester,
    testLogger,
  }) => {
    testLogger.info('Starting responsive visual test');

    const productListPage = new ProductListPage(page);

    // Test multiple viewport sizes
    const viewports = [
      { name: 'mobile', width: 375, height: 667 }, // iPhone SE
      { name: 'tablet', width: 768, height: 1024 }, // iPad
      { name: 'desktop', width: 1920, height: 1080 }, // Full HD
    ];

    for (const viewport of viewports) {
      testLogger.step(`Testing ${viewport.name} viewport (${viewport.width}x${viewport.height})`);

      // Set viewport
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      // Navigate and wait
      await productListPage.navigate();
      await productListPage.waitUntilLoaded();
      await page.waitForTimeout(500); // Wait for responsive layout

      // Compare screenshot
      const result = await visualTester.compareScreenshot(
        page,
        `homepage-${viewport.name}-${viewport.width}x${viewport.height}`,
        {
          fullPage: true,
          threshold: 0.15,
        }
      );

      expect(result.match, `${viewport.name} viewport mismatch!`).toBe(true);

      testLogger.info(`${viewport.name} viewport: ${result.match ? 'PASSED' : 'FAILED'}`);
    }
  });
});
