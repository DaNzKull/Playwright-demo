import { FullConfig } from '@playwright/test';
import { logger } from '../utils/logger';

async function globalSetup(config: FullConfig): Promise<void> {
  const startTime = Date.now();

  logger.info('═══════════════════════════════════════════════════════════');
  logger.info('GLOBAL SETUP - Starting test framework initialization');
  logger.info('═══════════════════════════════════════════════════════════');

  try {
    await validateEnvironment();
    await cleanupPreviousRuns();
    logConfiguration(config);

    const duration = Date.now() - startTime;
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info(`GLOBAL SETUP - Completed in ${duration}ms`);
    logger.info('═══════════════════════════════════════════════════════════');
  } catch (error) {
    logger.error('GLOBAL SETUP FAILED:', error);
    throw error; // Fail fast if setup fails
  }
}

async function validateEnvironment(): Promise<void> {
  logger.info('Validating environment...');

  const requiredVars: string[] = [
    // 'BASE_URL',
    // 'API_URL',
  ];

  const missingVars = requiredVars.filter((varName: string) => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}\n` +
        'Please check your .env file or CI configuration.'
    );
  }

  logger.info(`Environment: ${process.env.TEST_ENV || 'staging'}`);
  logger.info(`Base URL: ${process.env.BASE_URL || 'https://practicesoftwaretesting.com'}`);
  logger.info(`CI: ${process.env.CI ? 'true' : 'false'}`);

  logger.info('Environment validation passed');
}

async function cleanupPreviousRuns(): Promise<void> {
  logger.info('Cleaning up previous test runs...');
  const fs = await import('fs');
  const path = await import('path');
  const allureResultsDir = path.resolve('./allure-results');
  if (fs.existsSync(allureResultsDir)) {
    if (!process.env.CI) {
      logger.info('Allure results preserved for history tracking');
    }
  }

  const screenshotsActual = path.resolve('./tests/visual-regression/actual');
  const screenshotsDiffs = path.resolve('./tests/visual-regression/diffs');

  for (const dir of [screenshotsActual, screenshotsDiffs]) {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        if (file.endsWith('.png')) {
          fs.unlinkSync(path.join(dir, file));
        }
      }
      logger.info(`Cleaned: ${dir}`);
    }
  }

  logger.info('Cleanup completed');
}

function logConfiguration(config: FullConfig): void {
  logger.info('Test Configuration:');
  logger.info(`  - Workers: ${config.workers}`);
  logger.info(`  - Retries: ${config.projects[0]?.retries || 0}`);
  logger.info(`  - Timeout: ${config.projects[0]?.timeout || 'default'}ms`);
  logger.info(`  - Projects: ${config.projects.map((p) => p.name).join(', ')}`);
  logger.info(`  - Test Directory: ${config.projects[0]?.testDir || './tests'}`);
}

export default globalSetup;
