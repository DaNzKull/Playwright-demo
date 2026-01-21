import { test as base, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

/**
 * Visual Testing Fixture
 *
 * Provides screenshot comparison capabilities for visual regression testing.
 * Compares current screenshots against baseline images and generates diff images.
 */

export interface ScreenshotOptions {
  fullPage?: boolean;
  clip?: { x: number; y: number; width: number; height: number };
  threshold?: number; // Percentage threshold for acceptable difference (0-1)
}

export interface ComparisonResult {
  match: boolean;
  diffPixels: number;
  diffPercentage: number;
  baselinePath: string;
  actualPath: string;
  diffPath: string;
}

export class VisualTester {
  private baselineDir: string;
  private actualDir: string;
  private diffDir: string;

  constructor() {
    const visualDir = path.join(process.cwd(), 'tests', 'visual-regression');
    this.baselineDir = path.join(visualDir, 'baselines');
    this.actualDir = path.join(visualDir, 'actual');
    this.diffDir = path.join(visualDir, 'diffs');

    // Ensure directories exist
    [this.baselineDir, this.actualDir, this.diffDir].forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async compareScreenshot(
    page: Page,
    name: string,
    options: ScreenshotOptions = {}
  ): Promise<ComparisonResult> {
    const { fullPage = true, clip, threshold = 0.1 } = options;

    const baselinePath = path.join(this.baselineDir, `${name}.png`);
    const actualPath = path.join(this.actualDir, `${name}.png`);
    const diffPath = path.join(this.diffDir, `${name}-diff.png`);

    // Take current screenshot
    const screenshotOptions: any = { fullPage };
    if (clip) {
      screenshotOptions.fullPage = false;
      screenshotOptions.clip = clip;
    }

    const actualBuffer = await page.screenshot(screenshotOptions);
    fs.writeFileSync(actualPath, actualBuffer);

    // Check if baseline exists
    if (!fs.existsSync(baselinePath)) {
      // Create baseline from current screenshot
      fs.copyFileSync(actualPath, baselinePath);
      return {
        match: true,
        diffPixels: 0,
        diffPercentage: 0,
        baselinePath,
        actualPath,
        diffPath,
      };
    }

    // Compare with baseline
    const baselineBuffer = fs.readFileSync(baselinePath);
    const baselineImg = PNG.sync.read(baselineBuffer);
    const actualImg = PNG.sync.read(actualBuffer);

    // Handle size mismatch
    if (baselineImg.width !== actualImg.width || baselineImg.height !== actualImg.height) {
      return {
        match: false,
        diffPixels: -1,
        diffPercentage: 100,
        baselinePath,
        actualPath,
        diffPath,
      };
    }

    const { width, height } = baselineImg;
    const diffImg = new PNG({ width, height });

    const diffPixels = pixelmatch(
      baselineImg.data,
      actualImg.data,
      diffImg.data,
      width,
      height,
      { threshold: 0.1 } // Pixel-level threshold for anti-aliasing
    );

    // Save diff image
    fs.writeFileSync(diffPath, PNG.sync.write(diffImg));

    const totalPixels = width * height;
    const diffPercentage = (diffPixels / totalPixels) * 100;
    const match = diffPercentage <= threshold;

    return {
      match,
      diffPixels,
      diffPercentage,
      baselinePath,
      actualPath,
      diffPath,
    };
  }

  updateBaseline(name: string): void {
    const baselinePath = path.join(this.baselineDir, `${name}.png`);
    const actualPath = path.join(this.actualDir, `${name}.png`);

    if (fs.existsSync(actualPath)) {
      fs.copyFileSync(actualPath, baselinePath);
    }
  }
}

/**
 * Test Logger for visual tests
 */
export class TestLogger {
  private testName: string;

  constructor(testName: string) {
    this.testName = testName;
  }

  info(message: string, data?: any): void {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [INFO] [${this.testName}] ${message}`);
    if (data) {
      console.log(`  Data: ${JSON.stringify(data)}`);
    }
  }

  step(message: string): void {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [STEP] [${this.testName}] ${message}`);
  }

  warn(message: string): void {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] [WARN] [${this.testName}] ${message}`);
  }

  error(message: string, error?: Error): void {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] [ERROR] [${this.testName}] ${message}`);
    if (error) {
      console.error(`  Error: ${error.message}`);
    }
  }
}

// Extended test fixture with visual testing capabilities
type VisualFixtures = {
  visualTester: VisualTester;
  testLogger: TestLogger;
};

export const test = base.extend<VisualFixtures>({
  visualTester: async ({}, use) => {
    const visualTester = new VisualTester();
    await use(visualTester);
  },

  testLogger: async ({}, use, testInfo) => {
    const logger = new TestLogger(testInfo.title);
    await use(logger);
  },
});

export { expect } from '@playwright/test';
