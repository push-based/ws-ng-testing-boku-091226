import { test, expect } from '@playwright/test';

// Exercise 01c: this test checks a price through the whole app. The exercise replaces it with a unit test.
test('three days of the cordless drill cost 36 euros', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.goto('/items/33');
  await page.getByLabel('Days').fill('3');

  await expect(page.getByText('Price: €36.00')).toBeVisible();
});
