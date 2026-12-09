import { test, expect } from '@playwright/test';

// Deliberately brittle: selectors are tied to CSS classes and DOM position (exercise 09c).
test.describe('catalog (legacy selectors)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('.login-form input[type="text"]', 'member');
    await page.fill('.login-form input[type="password"]', 'member');
    await page.click('button.btn-primary');
    await page.waitForSelector('.catalog-list');
  });

  test('lists the gear', async ({ page }) => {
    expect(await page.locator('.catalog-list > li').count()).toBeGreaterThan(
      30,
    );
    await expect(
      page.locator('.catalog-list > li:nth-child(1) .item-name a'),
    ).toHaveText('Mirrorless body');
  });

  test('search narrows the list', async ({ page }) => {
    await page.fill('.search-box input', 'tent');
    await expect(page.locator('.catalog-list > li')).toHaveCount(1);
    await expect(page.locator('.catalog-list .item-name')).toHaveText(
      'Two-person tent',
    );
  });

  test('opens an item', async ({ page }) => {
    await page.click('.catalog-list > li:nth-child(2) a');
    await expect(page.locator('h1')).toHaveText('35mm prime lens');
  });
});
