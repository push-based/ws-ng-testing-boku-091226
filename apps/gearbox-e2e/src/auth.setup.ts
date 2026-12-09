import { test, expect } from '@playwright/test';

// Signs in once and saves the browser state. Not collected until a "setup" project points at it (exercise 11b).
test('sign in as admin', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password').fill('admin');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);
  await page.context().storageState({ path: '.auth/admin.json' });
});
