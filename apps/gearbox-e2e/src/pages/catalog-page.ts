import type { Locator, Page } from '@playwright/test';
import { ItemRow } from './item-row';

/** The catalog (`/catalog`). Locators and user actions only, no assertions. */
export class CatalogPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/catalog');
  }

  async search(term: string): Promise<void> {
    await this.page.getByLabel('Search gear').fill(term);
  }

  rows(): Locator {
    return this.page.getByRole('listitem');
  }

  row(name: string): ItemRow {
    return new ItemRow(this.rows().filter({ hasText: name }));
  }
}
