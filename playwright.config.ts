import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: !isCI,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: [
    ['list'],
    [
      'html',
      {
        open: isCI ? 'never' : 'on-failure',
        outputFolder: 'playwright-report',
      },
    ],
    [
      'allure-playwright',
      {
        outputFolder: 'allure-results',
        suiteTitle: true,
        detail: true,
        categories: [
          {
            name: 'Outdated tests',
            messageRegex: '.*FileNotFound.*',
          },
          {
            name: 'Infrastructure problems',
            messageRegex: '.*ECONNREFUSED.*',
            matchedStatuses: ['broken'],
          },
        ],
        environmentInfo: {
          E2E_NODE_VERSION: process.version,
          E2E_OS: process.platform,
          E2E_ENV: process.env.TEST_ENV || 'staging',
        },
      },
    ],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  globalSetup: require.resolve('./src/config/global-setup'),
  globalTeardown: require.resolve('./src/config/global-teardown'),
  timeout: 60000, // 60 seconds per test
  expect: {
    timeout: 10000, // 10 seconds for expect assertions
  },
  use: {
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 720 },
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 12'] },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_URL ?? 'https://api.practicesoftwaretesting.com',
      },
    },
  ],
});
