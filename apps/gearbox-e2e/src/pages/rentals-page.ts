import type { Locator, Page } from '@playwright/test';

/** The rentals page (`/rentals`). Locators and user actions only, no assertions. */
export class RentalsPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/rentals');
  }

  row(itemName: string): Locator {
    return this.page.getByRole('listitem').filter({ hasText: itemName });
  }

  returnButton(itemName: string): Locator {
    return this.page.getByRole('button', { name: `Return ${itemName}` });
  }

  confirmButton(): Locator {
    return this.page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Return item' });
  }

  /** The toast area. It carries role "status", so filter it by its text. */
  toast(text: string): Locator {
    return this.page.getByRole('status').filter({ hasText: text });
  }

  undoButton(): Locator {
    return this.page.getByRole('button', { name: 'Undo' });
  }

  /** Clicks Return and then confirms in the dialog. */
  async returnItem(itemName: string): Promise<void> {
    await this.returnButton(itemName).click();
    await this.confirmButton().click();
  }
}
