import { test, expect } from './fixtures';

// No login steps: the browser starts with the member's saved state (exercise 11b).
test.use({ storageState: '.auth/member.json' });

test('returning an item removes it from the list and offers undo', async ({
  rentalsPage,
}) => {
  await rentalsPage.goto();

  await rentalsPage.returnItem('Mirrorless body');

  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();
  await expect(rentalsPage.toast('Returned Mirrorless body')).toBeVisible();
  await expect(rentalsPage.undoButton()).toBeVisible();
});

test('a failing return puts the item back and says so', async ({
  page,
  rentalsPage,
}) => {
  await page.route('**/api/rentals/*/return', (route) =>
    route.fulfill({ status: 500, json: { message: 'boom' } }),
  );
  await rentalsPage.goto();

  await rentalsPage.returnItem('Mirrorless body');
  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();

  // The request is only sent when the 5 s undo toast expires, so wait longer than 5 s.
  await expect(rentalsPage.toast('Could not return the item')).toBeVisible({
    timeout: 10_000,
  });
  await expect(rentalsPage.row('Mirrorless body')).toBeVisible();
});
