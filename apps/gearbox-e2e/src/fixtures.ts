import { test as base, expect } from '@playwright/test';
import { CatalogPage } from './pages/catalog-page';

export const test = base.extend<{ catalogPage: CatalogPage }>({
  // Signs in as the member and hands over the catalog.
  catalogPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('member');
    await page.getByLabel('Password').fill('member');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/catalog/);

    await use(new CatalogPage(page));
  },
});

export { expect };
