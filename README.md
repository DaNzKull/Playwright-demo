# PSTdemo - Playwright Test Framework

A test automation framework for [Practice Software Testing](https://practicesoftwaretesting.com) built with Playwright and TypeScript.

## Tech Stack

- **Playwright** - Browser automation
- **TypeScript** - Type safety
- **Winston** - Logging
- **Faker.js** - Test data generation
- **AJV** - JSON Schema validation
- **Pixelmatch** - Visual regression testing
- **ESLint & Prettier** - Code quality

## Project Structure

```
src/
├── api/              # API clients and schemas
├── components/       # Reusable UI components
├── fixtures/         # Playwright fixtures
├── pages/            # Page Objects
├── config/           # Global setup/teardown
└── utils/            # Helper utilities

tests/
├── api/              # API tests
├── e2e/              # End-to-end tests
├── integration/      # Integration tests
└── visual-regression/# Visual tests
```

## Getting Started

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## Running Tests

```bash
# All tests
npm test

# Smoke tests
npm run test:smoke

# API tests
npm run test:api

# Visual tests
npm run test:visual

# E2E tests
npm run test:e2e

# Interactive UI mode
npm run test:ui

# Headed mode
npm run test:headed
```

## Reports

```bash
# Allure report
npm run report:allure

# Playwright HTML report
npm run report:html
```
