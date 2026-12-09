import { test, expect } from './fixtures';

test('an empty catalog shows the empty state', async ({
  page,
  catalogPage,
}) => {
  await page.route('**/api/items*', (route) => route.fulfill({ json: [] }));

  await catalogPage.goto();

  await expect(page.getByText('No gear matches your search.')).toBeVisible();
});

test('a failing API shows the error banner', async ({ page, catalogPage }) => {
  await page.route('**/api/items*', (route) =>
    route.fulfill({ status: 500, json: { message: 'boom' } }),
  );

  await catalogPage.search('drill');

  await expect(page.getByRole('alert')).toContainText(
    'Could not load the catalog.',
  );
});
