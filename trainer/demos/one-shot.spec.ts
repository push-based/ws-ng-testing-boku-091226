import { test, expect } from '@playwright/test';

// A rented item stays rented, so every repeat of this test rents a different item.
const GEAR = [
  'Cordless drill',
  'Circular saw',
  'Pressure washer',
  'Ladder 3 m',
  'Wet vacuum',
  'Tile cutter',
  'Angle grinder',
  'Laser level',
  'Headlamp',
  'Camp stove',
  'Sleeping bag',
  'Folding table',
];

test('one-shot: the rental row is visible right after the redirect', async ({
  page,
}, testInfo) => {
  const gear = GEAR[testInfo.repeatEachIndex];

  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.getByLabel('Search gear').fill(gear);
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('link', { name: gear }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(gear);

  await page.getByLabel('Days').fill('2');
  await page.getByRole('button', { name: 'Rent' }).click();

  await expect(page).toHaveURL(/\/rentals/);
  const row = page.getByRole('listitem').filter({ hasText: gear });
  expect(await row.isVisible()).toBe(true);
});
