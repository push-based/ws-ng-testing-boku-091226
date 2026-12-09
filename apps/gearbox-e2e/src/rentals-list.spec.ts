import { test, expect } from '@playwright/test';

test('a member sees their open rentals', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.goto('/rentals');

  const rows = page.getByRole('listitem');
  await expect(rows.filter({ hasText: 'Mirrorless body' })).toBeVisible();
  await expect(rows.filter({ hasText: '35mm prime lens' })).toBeVisible();
  await expect(rows.filter({ hasText: 'Telephoto zoom' })).toBeVisible();
  await expect(rows.filter({ hasText: 'Action cam' })).toBeHidden();
});
