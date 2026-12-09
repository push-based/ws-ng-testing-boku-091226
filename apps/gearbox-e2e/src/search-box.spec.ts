import { test, expect } from '@playwright/test';

test('typing in the search box narrows the catalog', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.getByRole('searchbox', { name: 'Search gear' }).fill('tent');

  await expect(page.getByRole('listitem')).toHaveCount(1);
});
