import { test, expect } from '@playwright/test';

test('the catalog is full after signing in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await expect(page.getByRole('listitem')).toHaveCount(40);
});
