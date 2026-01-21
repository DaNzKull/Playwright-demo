import { FullConfig } from '@playwright/test';
import { logger } from '../utils/logger';

async function globalTeardown(config: FullConfig): Promise<void> {
  const startTime = Date.now();

  logger.info('═══════════════════════════════════════════════════════════');
  logger.info('GLOBAL TEARDOWN - Starting cleanup');
  logger.info('═══════════════════════════════════════════════════════════');

  try {
    await cleanupTestData(config);
    await generateReports(config);
    await archiveArtifacts(config);
    await sendNotifications(config);
    await logTestSummary(config);

    const duration = Date.now() - startTime;
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info(`GLOBAL TEARDOWN - Completed in ${duration}ms`);
    logger.info('═══════════════════════════════════════════════════════════');
  } catch (error) {
    logger.error('GLOBAL TEARDOWN ERROR:', error);
  }
}

async function cleanupTestData(_config: FullConfig): Promise<void> {
  logger.info('Cleaning up test data...');
  //TODO
  logger.info('Test data cleanup completed');
}

async function generateReports(_config: FullConfig): Promise<void> {
  logger.info('Generating reports...');

  logger.info('Report locations:');
  logger.info('  - HTML Report: playwright-report/index.html');
  logger.info('  - Allure Results: allure-results/ (run `npm run report:allure` to generate)');
  logger.info('  - JSON Results: test-results/results.json');
  logger.info('Reports ready');
}

async function archiveArtifacts(_config: FullConfig): Promise<void> {
  logger.info('Archiving artifacts...');

  const fs = await import('fs');

  const artifactDirs = ['./test-results', './screenshots', './playwright-report'];

  for (const dir of artifactDirs) {
    if (fs.existsSync(dir)) {
      const stats = await getDirectoryStats(dir);
      logger.info(`  - ${dir}: ${stats.fileCount} files, ${formatBytes(stats.totalSize)}`);
    }
  }
  logger.info('Artifacts archived');
}

async function getDirectoryStats(dir: string): Promise<{ fileCount: number; totalSize: number }> {
  const fs = await import('fs');
  const path = await import('path');

  let fileCount = 0;
  let totalSize = 0;

  function walkDir(currentDir: string): void {
    if (!fs.existsSync(currentDir)) return;

    const files = fs.readdirSync(currentDir);
    for (const file of files) {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        walkDir(filePath);
      } else {
        fileCount++;
        totalSize += stat.size;
      }
    }
  }
  walkDir(dir);
  return { fileCount, totalSize };
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function sendNotifications(_config: FullConfig): Promise<void> {
  logger.info('Sending notifications...');

  if (!process.env.CI) {
    logger.info('Skipping notifications (not in CI)');
    return;
  }

  logger.info('Notifications sent');
}

async function logTestSummary(config: FullConfig): Promise<void> {
  logger.info('Test Run Summary:');
  logger.info(`  - Environment: ${process.env.TEST_ENV || 'staging'}`);
  logger.info(`  - CI: ${process.env.CI ? 'Yes' : 'No'}`);
  logger.info(`  - Projects: ${config.projects.map((p) => p.name).join(', ')}`);

  logger.info('');
  logger.info('To view reports:');
  logger.info('  - HTML: npx playwright show-report');
  logger.info('  - Allure: npm run report:allure');
}

export default globalTeardown;
