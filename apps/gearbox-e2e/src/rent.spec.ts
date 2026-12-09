import { test, expect } from './fixtures';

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

test('a member finds an item and rents it', async ({
  page,
  catalogPage,
}, testInfo) => {
  const gear = GEAR[testInfo.repeatEachIndex];

  await catalogPage.search(gear);
  await expect(catalogPage.rows()).toHaveCount(1);
  await catalogPage.row(gear).open();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(gear);

  await page.getByLabel('Days').fill('2');
  await page.getByRole('button', { name: 'Rent' }).click();

  await expect(page).toHaveURL(/\/rentals/);
  await expect(page.getByText(`Rented ${gear} for 2 day(s)`)).toBeVisible();
  const row = page.getByRole('listitem').filter({ hasText: gear });
  await expect(row).toContainText('Due in 2 days');
});
