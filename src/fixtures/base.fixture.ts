import { test as base } from '@playwright/test';
import { TestLogger } from '../utils/logger';
import { ProductApiClient } from '../api/clients/ProductApiClient';
import { UserApiClient } from '../api/clients/UserApiClient';
import { CartApiClient } from '../api/clients/CartApiClient';
import { SchemaValidator } from '../api/validators/SchemaValidator';
import { env } from '../utils/environment';

type BaseFixtures = {
  testLogger: TestLogger;
  productApi: ProductApiClient;
  userApi: UserApiClient;
  cartApi: CartApiClient;
  schemaValidator: SchemaValidator;
};

export const test = base.extend<BaseFixtures>({
  testLogger: async ({}, use, testInfo) => {
    const logger = new TestLogger(testInfo.title);
    logger.info('Test started', {
      file: testInfo.file,
      project: testInfo.project.name,
    });

    await use(logger);

    logger.info('Test completed', {
      status: testInfo.status,
      duration: testInfo.duration,
    });
  },

  productApi: async ({ request }, use) => {
    const apiClient = new ProductApiClient(request, env.apiUrl);

    await use(apiClient);
  },

  userApi: async ({ request }, use) => {
    const apiClient = new UserApiClient(request, env.apiUrl);
    await use(apiClient);
  },

  cartApi: async ({ request }, use) => {
    const apiClient = new CartApiClient(request, env.apiUrl);
    await use(apiClient);
  },

  schemaValidator: async ({}, use) => {
    const validator = new SchemaValidator();

    await use(validator);
  },
});

export { expect } from '@playwright/test';
