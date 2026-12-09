import { test, expect } from '@playwright/test';

// No login steps: the browser starts with the member's saved state.
test.use({ storageState: '.auth/member.json' });

test('a member does not see the delete button', async ({ page }) => {
  await page.goto('/items/33');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cordless drill',
  );
  await expect(page.getByRole('button', { name: 'Delete item' })).toBeHidden();
});
