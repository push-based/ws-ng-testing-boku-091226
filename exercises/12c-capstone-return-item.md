<!-- exercise-nav-top -->
[« 12b Run it in CI](12b-run-like-ci.md) · [Index](README.md)

# Exercise: Capstone: return an item

The best check of what you learned is a feature that nobody prepared for you. In pairs, we're going to write the E2E tests for one we have not touched yet: a member returns a rented item on `/rentals`. We use what the day taught: role locators, retrying assertions, page objects through a fixture, saved login state and a mocked error.

## Goal

A new feature and no script to follow: you test it end to end on your own.

> [!NOTE]
> **How the feature works.** _Return_ on a rental opens a confirm dialog ("Return Mirrorless body?"). After you confirm, the row disappears and a toast says "Returned Mirrorless body" with an _Undo_ button. The request to the API (`POST /api/rentals/:id/return`) is sent only when the toast expires after 5 seconds, or when you leave the page. If that request fails, the row comes back and a toast says "Could not return the item. Please try again."
>
> The member `member` has three open rentals, among them "Mirrorless body" (overdue) and "35mm prime lens" (due today).

> [!WARNING]
> The failure message arrives about 5 seconds after the click, because that is when the request is sent. The default assertion timeout is 5 seconds, so give that one assertion `{ timeout: 10_000 }`. Waiting longer in one assertion is fine: waiting with `waitForTimeout` is not.

> [!TIP]
> `ItemsPage` and `RentalsPage` are provided in `apps/gearbox-e2e/src/pages/`. They hold locators and actions only, so every `expect` stays in your spec. Read `rentals-page.ts` before you write a line.

## 1. Provide the page object through the fixture

Add a `rentalsPage` fixture next to `catalogPage` in `apps/gearbox-e2e/src/fixtures.ts`. It does not sign in: the spec will start from saved state.

<details>
  <summary>Skeleton: a second fixture</summary>

```ts
// apps/gearbox-e2e/src/fixtures.ts
export const test = base.extend<{
  catalogPage: CatalogPage;
  rentalsPage: /* the type */;
}>({
  /* catalogPage as before */

  rentalsPage: async ({ page }, use) => {
    await use(/* a RentalsPage for this page */);
  },
});
```

</details>

<details>
  <summary>Solution: fixtures.ts with both fixtures</summary>

```ts
// apps/gearbox-e2e/src/fixtures.ts
import { test as base, expect } from '@playwright/test';
import { CatalogPage } from './pages/catalog-page';
import { RentalsPage } from './pages/rentals-page';

export const test = base.extend<{
  catalogPage: CatalogPage;
  rentalsPage: RentalsPage;
}>({
  // Signs in as the member and hands over the catalog.
  catalogPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('member');
    await page.getByLabel('Password').fill('member');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/catalog/);

    await use(new CatalogPage(page));
  },

  rentalsPage: async ({ page }, use) => {
    await use(new RentalsPage(page));
  },
});

export { expect };
```

</details>

Checkpoint: `npx tsc --noEmit -p apps/gearbox-e2e/tsconfig.json` → no output.

## 2. Spec 1: the happy path

Create the new file `apps/gearbox-e2e/src/return-item.spec.ts`. The browser starts as the member (`test.use({ storageState: '.auth/member.json' })`, from 11b). Open `/rentals`, return "Mirrorless body", then assert three things: the row is gone, the toast says "Returned Mirrorless body", and the _Undo_ button is visible.

<details>
  <summary>Skeleton: the happy-path spec</summary>

```ts
// apps/gearbox-e2e/src/return-item.spec.ts
import { test, expect } from './fixtures';

test.use({ storageState: '.auth/member.json' });

test('returning an item removes it from the list and offers undo', async ({ rentalsPage }) => {
  await rentalsPage.goto();

  await rentalsPage./* return the item */;

  await expect(/* the row */).toBeHidden();
  await expect(/* the toast for this item */).toBeVisible();
  await expect(/* the undo button */).toBeVisible();
});
```

</details>

<details>
  <summary>Solution: the happy-path spec</summary>

```ts
// apps/gearbox-e2e/src/return-item.spec.ts
import { test, expect } from './fixtures';

// No login steps: the browser starts with the member's saved state (exercise 11b).
test.use({ storageState: '.auth/member.json' });

test('returning an item removes it from the list and offers undo', async ({ rentalsPage }) => {
  await rentalsPage.goto();

  await rentalsPage.returnItem('Mirrorless body');

  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();
  await expect(rentalsPage.toast('Returned Mirrorless body')).toBeVisible();
  await expect(rentalsPage.undoButton()).toBeVisible();
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium return-item` → `3 passed` (2 setup tests and your spec).

## 3. Spec 2: a failing return

Mock the return request so it answers 500. The route pattern is `**/api/rentals/*/return`, and it goes in before you click. Return "Mirrorless body" and assert both halves of the failure: the toast "Could not return the item" appears (with the longer timeout), and the row is listed again.

<details>
  <summary>Skeleton: the error-path spec</summary>

```ts
// apps/gearbox-e2e/src/return-item.spec.ts
test('a failing return puts the item back and says so', async ({ page, rentalsPage }) => {
  /* mock the return endpoint with a 500, before any click */
  await rentalsPage.goto();

  /* return the item; assert the row is gone */

  // The request is only sent when the 5 s undo toast expires, so wait longer than 5 s.
  await expect(/* the failure toast */).toBeVisible({ timeout: 10_000 });
  await expect(/* the row, back in the list */).toBeVisible();
});
```

</details>

<details>
  <summary>Solution: the error-path spec</summary>

```ts
// apps/gearbox-e2e/src/return-item.spec.ts
test('a failing return puts the item back and says so', async ({ page, rentalsPage }) => {
  await page.route('**/api/rentals/*/return', (route) => route.fulfill({ status: 500, json: { message: 'boom' } }));
  await rentalsPage.goto();

  await rentalsPage.returnItem('Mirrorless body');
  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();

  // The request is only sent when the 5 s undo toast expires, so wait longer than 5 s.
  await expect(rentalsPage.toast('Could not return the item')).toBeVisible({
    timeout: 10_000,
  });
  await expect(rentalsPage.row('Mirrorless body')).toBeVisible();
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium return-item` → `4 passed` (about 7 seconds of test time, most of it the 5 second wait).

## 4. Prove it ten times

A spec that passes once has not proved much. Repeat both ten times on the slow API, where every response takes 400 ms longer. A spec that leaves data behind fails on its second repeat.

> [!NOTE]
> Both specs stay repeatable because the happy path ends before the 5 second toast expires, so the server never sees the return, and the error path never reaches the server at all.

Checkpoint: `npm run e2e:slow -- return-item --repeat-each=10` → `22 passed` (about 17 seconds).

## 5. Break it

A mocked error test must go red when the page ignores the error. In `apps/gearbox/src/app/pages/rentals.ts`, in the `error:` handler of `commit`, delete the line `this.returned.update(({ [id]: _, ...rest }) => rest);`. Leave the toast line in place. Run the spec, then restore the file with `git checkout apps/gearbox/src/app/pages/rentals.ts` and run it again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium return-item` with the break → `1 failed`, `3 passed`, with `Locator: getByRole('listitem').filter({ hasText: 'Mirrorless body' })`, `Expected: visible` and `element(s) not found`; restored → `4 passed`.

The toast still appears with the break, so a spec that only asserted the toast would have stayed green.

## 6. Score yourselves

Mark each row. All seven core rows "Meets" means you are done. The bonus row is optional.

| Rubric criterion | Meets                                                                            | Not yet                                                |
| ---------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Scope            | 2 specs, both green                                                              | a spec is missing or red                               |
| Locators         | role, label or text; test id only where no role fits; 0 CSS                      | CSS or `nth-child` locators                            |
| Assertions       | retrying assertions only; no `expect(await …)`, no `waitForTimeout`              | one-shot reads or sleeps                               |
| Isolation        | each spec passes alone and in any order                                          | depends on another spec or leftover data               |
| Error path       | route registered before the click; asserts both the toast and the unchanged list | route after the click, or only the toast               |
| Structure        | page objects provided through a fixture; no assertions inside them               | `new …Page` in the spec; `expect` inside a page object |
| Stability        | `--repeat-each=10` green on the slow API                                         | any red in the run                                     |
| Bonus            | three more specs, a shuffled run, a CI run (step 7)                              | optional                                               |

Check two rows with a command:

Checkpoint: `grep -rnE "waitForTimeout|expect\(await|new [A-Za-z]*Page\(" apps/gearbox-e2e/src/return-item.spec.ts` → no output.

Checkpoint: `grep -n "expect" apps/gearbox-e2e/src/pages/rentals-page.ts` → no output.

Review: which rubric row did you fail first, and what fixed it?

## 7. BONUS: three more specs, a shuffled run, a CI run

> [!NOTE]
> Optional. For when you finish early. Do the items in this order.

1. **Three more specs** in `return-item.spec.ts`. _Undo_: click `rentalsPage.undoButton()`, the row is visible again. _Cancel_: open the dialog, click the _Cancel_ button, the row is still listed and the `alertdialog` is hidden. _An overdue item can be returned_: the row for "Mirrorless body" says "Overdue by", then return it and it is gone.
2. **Run with a shuffled order.** The whole suite should stay green in a random order.
3. **Push and get a CI run.** Push your branch. The pull request from exercise 12b runs the pipeline again. The workflow runs the end-to-end tests with CI defaults: one worker and two retries. Because of `failOnFlakyTests`, a retry that was needed turns the job red.

<details>
  <summary>Solution: the three extra specs</summary>

```ts
// apps/gearbox-e2e/src/return-item.spec.ts
test('undo puts the item back', async ({ rentalsPage }) => {
  await rentalsPage.goto();
  await rentalsPage.returnItem('Mirrorless body');
  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();

  await rentalsPage.undoButton().click();

  await expect(rentalsPage.row('Mirrorless body')).toBeVisible();
});

test('cancel keeps the item', async ({ page, rentalsPage }) => {
  await rentalsPage.goto();
  await rentalsPage.returnButton('Mirrorless body').click();

  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();

  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(rentalsPage.row('Mirrorless body')).toBeVisible();
});

test('an overdue item can be returned', async ({ rentalsPage }) => {
  await rentalsPage.goto();
  await expect(rentalsPage.row('Mirrorless body')).toContainText('Overdue by');

  await rentalsPage.returnItem('Mirrorless body');

  await expect(rentalsPage.row('Mirrorless body')).toBeHidden();
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium return-item` → `7 passed` (2 setup tests and five specs).

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium --shuffle --workers=1` → `20 passed`, and the output names the shuffle seed.

<!-- exercise-nav -->

---

[« 12b Run it in CI](12b-run-like-ci.md) · [Index](README.md)
