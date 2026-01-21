import { Page, Locator } from "@playwright/test";

export class FilterSideBar {
  readonly filterOptions: Locator;

  constructor(page: Page) {
    this.filterOptions = page.locator('[data-test^="category"]');
  }

  async selectFirstFilterOption(): Promise<void> {
    await this.filterOptions.first().click();
  }

  async selectFilterCategoryOption(category: string): Promise<void> {
    await this.filterOptions.filter({ hasText: category }).first().click();
  }
}
