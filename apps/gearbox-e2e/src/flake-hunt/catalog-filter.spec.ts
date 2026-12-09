import { test, expect } from '@playwright/test';

// Exercise 12a: this spec was green on every laptop and red in CI about one run in three.
test('the category filter narrows the catalog', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.getByLabel('Category').selectOption('tools');

  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(8);
});
