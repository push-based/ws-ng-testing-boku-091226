import type { Locator } from '@playwright/test';

/** One item card in the catalog list, scoped by its root locator. Locators and actions only. */
export class ItemRow {
  constructor(private readonly root: Locator) {}

  link(): Locator {
    return this.root.getByRole('link');
  }

  async open(): Promise<void> {
    await this.link().click();
  }
}
