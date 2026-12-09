import { test, expect } from '@playwright/test';

test.describe('catalog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('member');
    await page.getByLabel('Password').fill('member');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();
  });

  test('lists the gear', async ({ page }) => {
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(40);
    await expect(items.first()).toContainText('Mirrorless body');
  });

  test('search narrows the list', async ({ page }) => {
    await page.getByLabel('Search gear').fill('tent');
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(1);
    await expect(items).toContainText('Two-person tent');
  });

  test('opens an item', async ({ page }) => {
    await page.getByRole('link', { name: '35mm prime lens' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      '35mm prime lens',
    );
  });
});
