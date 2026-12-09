import { test, expect } from '@playwright/test';

// The rentals are mocked and the clock is fixed, so "today" is the same on every day the test runs.
test('due badges follow the due date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-18T12:00:00Z'));
  await page.route('**/api/rentals', (route) =>
    route.fulfill({
      json: [
        {
          id: 1,
          itemId: 1,
          itemName: 'Mirrorless body',
          user: 'member',
          from: '2026-11-13',
          dueDate: '2026-11-16',
          returnedAt: null,
        },
        {
          id: 2,
          itemId: 2,
          itemName: '35mm prime lens',
          user: 'member',
          from: '2026-11-15',
          dueDate: '2026-11-18',
          returnedAt: null,
        },
        {
          id: 3,
          itemId: 3,
          itemName: 'Telephoto zoom',
          user: 'member',
          from: '2026-11-17',
          dueDate: '2026-11-24',
          returnedAt: null,
        },
      ],
    }),
  );

  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);
  await page.goto('/rentals');

  const rows = page.getByRole('listitem');
  await expect(rows.filter({ hasText: 'Mirrorless body' })).toContainText(
    'Overdue by 2 days',
  );
  await expect(rows.filter({ hasText: '35mm prime lens' })).toContainText(
    'Due today',
  );
  await expect(rows.filter({ hasText: 'Telephoto zoom' })).toContainText(
    'Due in 6 days',
  );
});
