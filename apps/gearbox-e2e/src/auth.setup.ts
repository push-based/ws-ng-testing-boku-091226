import { test, expect } from '@playwright/test';

// Signs in once per role and saves the browser state for the tests that need it.
for (const role of ['admin', 'member']) {
  test(`sign in as ${role}`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(role);
    await page.getByLabel('Password').fill(role);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/catalog/);
    await page.context().storageState({ path: `.auth/${role}.json` });
  });
}
