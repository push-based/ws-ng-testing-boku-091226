<!-- exercise-nav-top -->
[« 10b Page objects + fixture](10b-page-objects-fixture.md) · [Index](README.md) · [11b Auth state per role »](11b-auth-state-per-role.md)

# Exercise: Network mocking

Some states the real backend will not show on demand: an empty list, a failing API. `page.route` sits between the page and the network and answers the request itself. We're going to use it to test both states of the catalog.

## Goal

Some states the backend never shows on demand. You'll produce them yourself by answering the page's requests.

> [!WARNING]
> Register the route before the action that triggers the request. A route added after the request has gone out never sees it.

> [!TIP]
> The start file signs in before each test, so the real catalog has already loaded when your test starts. To make the page ask again, reload it or type into the search field after you register the route.

## 1. Mock an empty catalog

The catalog calls `GET /api/items`, with a query string when you search. We answer that call with an empty list and reload the catalog. The app should then show the text `No gear matches your search.` Create the new file `apps/gearbox-e2e/src/catalog-states.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox-e2e/src/catalog-states.spec.ts
import { test, expect } from '@playwright/test';

// Signs in as the member. When a test starts, the catalog has already loaded the real items.
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();
});

test('an empty catalog shows the empty state', async ({ page }) => {
  await page.route(/* a glob for the items endpoint */, (route) =>
    route.fulfill({ json: [] }),
  );

  await page.reload();

  await expect(/* the empty-state text */).toBeVisible();
});
```

<details>
  <summary>Solution: the empty-state test</summary>

```ts
// apps/gearbox-e2e/src/catalog-states.spec.ts
test('an empty catalog shows the empty state', async ({ page }) => {
  await page.route('**/api/items*', (route) => route.fulfill({ json: [] }));

  await page.reload();

  await expect(page.getByText('No gear matches your search.')).toBeVisible();
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-states` → `1 passed`.

## 2. Mock a 500

Add a second test to the file. Answer the items request with `route.fulfill({ status: 500, json: { message: 'boom' } })`, then search: `page.getByLabel('Search gear').fill('drill')`. Expect the element with the role `alert` to contain `Could not load the catalog.`

<details>
  <summary>Solution: the error-banner test</summary>

```ts
// apps/gearbox-e2e/src/catalog-states.spec.ts
test('a failing API shows the error banner', async ({ page }) => {
  await page.route('**/api/items*', (route) => route.fulfill({ status: 500, json: { message: 'boom' } }));

  await page.getByLabel('Search gear').fill('drill');

  await expect(page.getByRole('alert')).toContainText('Could not load the catalog.');
});
```

</details>

Run each test five times: a mock should not depend on timing.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-states --repeat-each=5` → `10 passed`.

## 3. Break it: a glob without the trailing star

Change the glob in both tests to `'**/api/items'`, without the `*` at the end. Run the file and read which test fails. Restore the `*` in both tests and run it again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-states` with the break → `1 failed`, `1 passed`; restored → `2 passed`.

<details>
  <summary>Answer: why one test still passes</summary>

The empty-state test still passes: its request has no query string (`/api/items`), so the glob matches it. The search request is `/api/items?q=drill`. A glob must match the whole URL, and without the trailing `*` it does not match the query string. The mock never fired, the real API answered, and no banner appeared: the failure shows `Locator: getByRole('alert')` and `element(s) not found`. Nothing in the output says that a route was not used: the only symptom is the missing element.

</details>

## 4. BONUS: observe, modify, record

> [!NOTE]
> Optional. For when you finish early.

Add four more tests to `catalog-states.spec.ts`. Each one uses another tool of the same API:

1. **Change one response.** `route.fetch()` sends the real request. Rename the first item in the real answer and check that the first level 2 heading shows the new name.
2. **Wait for a response instead of mocking it.** `page.waitForResponse(...)` returns a promise. Create it before the search for "drill", await it after, and check the status is 200.
3. **Fail the connection.** `route.abort()` makes the request fail like a dropped connection. The app shows the same banner as for a 500.
4. **Record and replay a HAR.** `page.routeFromHAR('hars/items.har', { url: '**/api/items*', update: true })` records the real answers into `apps/gearbox-e2e/hars/`. Search for "drill" and check that one item is listed. Run it once, then switch to `update: false`: the test now replays the file and no longer asks the API for the recorded URLs. A request that is not in the file is aborted, so a search for "tent" would show the error banner. A HAR is a snapshot: delete `apps/gearbox-e2e/hars/` when you are done.

<details>
  <summary>Solution: the four bonus tests</summary>

```ts
// apps/gearbox-e2e/src/catalog-states.spec.ts
test('route.fetch then modify', async ({ page }) => {
  await page.route('**/api/items*', async (route) => {
    const response = await route.fetch();
    const items = await response.json();
    items[0].name = 'Renamed by the route';
    await route.fulfill({ response, json: items });
  });
  await page.reload();
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Renamed by the route');
});

test('waitForResponse', async ({ page }) => {
  const response = page.waitForResponse((r) => r.url().includes('/api/items?q=drill') && r.ok());
  await page.getByLabel('Search gear').fill('drill');
  expect((await response).status()).toBe(200);
});

test('a dropped connection shows the error banner', async ({ page }) => {
  await page.route('**/api/items*', (route) => route.abort());
  await page.getByLabel('Search gear').fill('drill');
  await expect(page.getByRole('alert')).toContainText('Could not load the catalog.');
});

test('the catalog from a HAR', async ({ page }) => {
  await page.routeFromHAR('hars/items.har', { url: '**/api/items*', update: true });
  await page.getByLabel('Search gear').fill('drill');
  await expect(page.getByRole('listitem')).toHaveCount(1);
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-states` → `6 passed`.

Checkpoint: `ls apps/gearbox-e2e/hars` → `items.har` and one `.json` file that holds the response body.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-states` with `update: false` → `6 passed`.

<!-- exercise-nav -->

---

[« 10b Page objects + fixture](10b-page-objects-fixture.md) · [Index](README.md) · [11b Auth state per role »](11b-auth-state-per-role.md)
