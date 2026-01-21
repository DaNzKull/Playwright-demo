import { test as base } from './base.fixture';
import { TestDataGenerator, ITestUser, ITestCreditCard } from '../utils/testData';

type TestDataFixtures = {
  testUser: ITestUser;
  testCreditCard: ITestCreditCard;
  testEmail: string;
  testPhone: string;
};

export const test = base.extend<TestDataFixtures>({
  testUser: async ({}, use) => {
    const user = TestDataGenerator.generateUser();
    await use(user);
  },

  testCreditCard: async ({}, use) => {
    const card = TestDataGenerator.generateCreditCard();
    await use(card);
  },

  testEmail: async ({}, use) => {
    const email = TestDataGenerator.generateRandomEmail();
    await use(email);
  },

  testPhone: async ({}, use) => {
    const phone = TestDataGenerator.generateRandomPhoneNumber();
    await use(phone);
  },
});

export { expect } from '@playwright/test';
