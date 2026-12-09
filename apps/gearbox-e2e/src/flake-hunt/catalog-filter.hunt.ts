import { test, expect } from '@playwright/test';

// A flaky spec: green on every laptop, red in CI about one run in three.
// Not collected yet: Playwright only runs *.spec.ts files (exercise 12a renames this one).
test('the category filter narrows the catalog', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.getByLabel('Category').selectOption('tools');
  await page.waitForTimeout(200); // let the list refresh

  const names = await page.getByRole('heading', { level: 2 }).allInnerTexts();
  expect(names).toHaveLength(8);
});
