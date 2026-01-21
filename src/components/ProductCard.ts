import { Locator } from "@playwright/test";

export class ProductCard {
  constructor(private readonly root: Locator) {}

  get container(): Locator {
    return this.root;
  }

  get name(): Locator {
    return this.root.getByTestId("product-name");
  }

  get price(): Locator {
    return this.root.getByTestId("product-price");
  }

  get image(): Locator {
    return this.root.locator("img");
  }
}
