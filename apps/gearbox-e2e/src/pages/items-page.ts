import type { Locator, Page } from '@playwright/test';

/** The item detail page (`/items/:id`). Locators and user actions only, no assertions. */
export class ItemsPage {
  constructor(private readonly page: Page) {}

  async goto(id: number): Promise<void> {
    await this.page.goto(`/items/${id}`);
  }

  heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  daysInput(): Locator {
    return this.page.getByLabel('Days');
  }

  rentButton(): Locator {
    return this.page.getByRole('button', { name: 'Rent', exact: true });
  }

  async rent(days: number): Promise<void> {
    await this.daysInput().fill(String(days));
    await this.rentButton().click();
  }
}
