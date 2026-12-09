<!-- exercise-nav-top -->
[« 11a Network mocking](11a-network-mocking.md) · [Index](README.md) · [11c Debug a broken suite »](11c-debug-broken-suite.md)

# Exercise: Auth state per role

Logging in through the UI before every test is slow and adds one more chance to flake. Let's sign in once per role in a setup project, save the browser state to a file, and let tests start already signed in.

## Goal

Sign in once, reuse the session, and let every test start where its story starts.

> [!NOTE]
> `apps/gearbox-e2e/src/auth.setup.ts` already exists for the admin. Playwright only collects `*.spec.ts` and `*.test.ts` files, so nothing runs it until a project points at it. The `setup` project you add in step 1 points at it with `testMatch`.

## 1. Wire the setup project

In `apps/gearbox-e2e/playwright.config.mts`, add this project as the first entry of `projects`:

```ts
// apps/gearbox-e2e/playwright.config.mts
// Runs first: signs in once per role and saves the browser state to .auth/.
{ name: 'setup', testMatch: /.*\.setup\.ts/ },
```

Then make the `chromium` and `mobile-chrome` projects depend on it, so that it runs before them. Add `.auth/` to the repository's `.gitignore` as well: a saved state holds a login token and must never be committed.

<details>
  <summary>Solution: config and .gitignore</summary>

```ts
// apps/gearbox-e2e/playwright.config.mts
// simplified: firefox and webkit are left out
projects: [
  // Runs first: signs in once per role and saves the browser state to .auth/.
  { name: 'setup', testMatch: /.*\.setup\.ts/ },

  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
    dependencies: ['setup'],
  },
  /* firefox and webkit as before */
  {
    name: 'mobile-chrome',
    use: { ...devices['Pixel 5'] },
    dependencies: ['setup'],
  },
],
```

```gitignore
# .gitignore
# Playwright saved browser state (logins)
.auth/
```

</details>

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts --project=chromium` → the first test line is `[setup] › auth.setup.ts:… › sign in as admin`.

## 2. Add the member to the setup file

The provided file signs in as `admin` and writes `.auth/admin.json`. Make it do the same for `member`. A loop over the two role names keeps the code in one place (the password equals the username in this demo app).

<details>
  <summary>Solution: auth.setup.ts for both roles</summary>

```ts
// apps/gearbox-e2e/src/auth.setup.ts
import { test, expect } from '@playwright/test';

// Signs in once per role and saves the browser state for the tests that need it.
for (const role of ['admin', 'member']) {
  test(`sign in as ${role}`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(role);
    await page.getByLabel('Password').fill(role);
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/catalog/);
    await page.context().storageState({ path: `.auth/${role}.json` });
  });
}
```

</details>

Run only the setup project and look at what it wrote:

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=setup` → `2 passed`.

Checkpoint: `ls apps/gearbox-e2e/.auth` → `admin.json  member.json`.

Checkpoint: `git check-ignore apps/gearbox-e2e/.auth/member.json` → the path is printed, so git ignores it.

## 3. Write the member spec

Create the new file `apps/gearbox-e2e/src/member-delete.spec.ts`. One line makes the browser start as the member: `test.use({ storageState: '.auth/member.json' })`. The test opens item 33 ("Cordless drill"), checks the heading, and checks that the button _Delete item_ is hidden. Assert the heading first so that "hidden" cannot pass on a page that has not loaded.

<details>
  <summary>Solution: member-delete.spec.ts</summary>

```ts
// apps/gearbox-e2e/src/member-delete.spec.ts
import { test, expect } from '@playwright/test';

// No login steps: the browser starts with the member's saved state.
test.use({ storageState: '.auth/member.json' });

test('a member does not see the delete button', async ({ page }) => {
  await page.goto('/items/33');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cordless drill');
  await expect(page.getByRole('button', { name: 'Delete item' })).toBeHidden();
});
```

</details>

Running `--project=chromium` runs the setup project first because `chromium` depends on it, so two setup tests count in the total.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium member-delete` → `3 passed` (2 setup tests and the spec).

## 4. Check that the test starts signed in

Run the spec with a trace and open it:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium member-delete --trace on
npx playwright show-trace dist/.playwright/apps/gearbox-e2e/test-output/member-delete-a-member-does-not-see-the-delete-button-chromium/trace.zip
```

> [!WARNING]
> If you use UI mode (`npx playwright test --ui`) instead, tick `setup` as well as `chromium` in the Projects filter: UI mode opens with only one project ticked. With `setup` unticked, a test that reads `.auth/member.json` fails with `Error reading storage state from .auth/member.json: ENOENT`.

Checkpoint: `npx playwright show-trace …/trace.zip` → the first action is `Navigate` to `/items/33`; there is no `fill` and no `click` on the login page.

## 5. Break it: the wrong role

Change the state file in the spec from `member.json` to `admin.json` and run it. The admin does see the button. Then change it back to `member.json` and run it again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium member-delete` with the break → `1 failed`, `2 passed`, with `Locator:  getByRole('button', { name: 'Delete item' })`, `Expected: hidden` and `Received: visible`; restored → `3 passed`.

Review: where else in this repo would you replace a UI login with saved state? Which one test should keep logging in through the real login page?

<!-- exercise-nav -->

---

[« 11a Network mocking](11a-network-mocking.md) · [Index](README.md) · [11c Debug a broken suite »](11c-debug-broken-suite.md)
