<!-- exercise-nav-top -->
[« 09c Locators](09c-locators.md) · [Index](README.md) · [10b Page objects + fixture »](10b-page-objects-fixture.md)

# Exercise: Rent journey

An end-to-end test must stay green when the backend is slow, so every step waits for the page instead of assuming it is ready. Let's write the journey "rent an item": a member signs in, searches, opens an item and rents it.

## Goal

A slow backend should not turn a test red. You'll write a user journey that stays green anyway.

> [!WARNING]
> The API keeps its data in memory, and a rented item stays rented. Each repeat of the test therefore rents a different item from a list we provide, so `--repeat-each` stays at 12 or fewer. `nx e2e` starts a fresh API for every run. If you use your own API (`npm start` or `npm run api`), reset it between runs with `curl -X POST http://localhost:3333/api/test/reset`.

> [!TIP]
> Two elements on the page have the role `status`: the toast area and the "Loading…" text. `getByRole('status')` alone can match both and trip strict mode. Match the toast by its text instead.

## 1. Sign in

The app redirects to `/login` when nobody is signed in, so the journey starts there. The spec does not exist yet. Create the new file `apps/gearbox-e2e/src/rent.spec.ts` and paste this start:

```ts
// apps/gearbox-e2e/src/rent.spec.ts
import { test, expect } from '@playwright/test';

// A rented item stays rented, so every repeat of this test rents a different item.
const GEAR = ['Cordless drill', 'Circular saw', 'Pressure washer', 'Ladder 3 m', 'Wet vacuum', 'Tile cutter', 'Angle grinder', 'Laser level', 'Headlamp', 'Camp stove', 'Sleeping bag', 'Folding table'];

test('a member finds an item and rents it', async ({ page }, testInfo) => {
  const gear = GEAR[testInfo.repeatEachIndex];

  await page.goto('/login');
  /* fill the two fields by label, click the button by role and name */
  await expect(page).toHaveURL(/* the catalog route */);
});
```

`testInfo` is the second parameter of the test function. `repeatEachIndex` is `0` in the first repeat, `1` in the second, and so on, so every repeat picks another item.

Complete the sign-in: fill the fields labelled `Username` and `Password` with `member`, click the button named `Log in`, and wait until the URL shows `/catalog`.

<details>
  <summary>Solution: the sign-in steps</summary>

```ts
// apps/gearbox-e2e/src/rent.spec.ts
await page.goto('/login');
await page.getByLabel('Username').fill('member');
await page.getByLabel('Password').fill('member');
await page.getByRole('button', { name: 'Log in' }).click();
await expect(page).toHaveURL(/\/catalog/);
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent` → `1 passed`.

## 2. Search and open the item

Type the item's name into the search box and check that exactly one item is left. Then open it and check the page heading shows the same name. Every check is a retrying assertion: the list refreshes after a request, and the heading appears after another.

<details>
  <summary>Solution: search and open</summary>

```ts
// apps/gearbox-e2e/src/rent.spec.ts
await page.getByLabel('Search gear').fill(gear);
await expect(page.getByRole('listitem')).toHaveCount(1);
await page.getByRole('link', { name: gear }).click();
await expect(page.getByRole('heading', { level: 1 })).toHaveText(gear);
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent` → `1 passed`.

## 3. Rent it for two days

Set the number of days to 2 and click _Rent_. The app then goes to `/rentals`, shows a toast "Rented … for 2 day(s)" and lists the item with a due badge. Assert all three, and end on the rental in the list.

<details>
  <summary>Skeleton: the rent step</summary>

```ts
// apps/gearbox-e2e/src/rent.spec.ts
/* fill the field labelled "Days" with 2, click the button named "Rent" */
await expect(page).toHaveURL(/\/rentals/);
await expect(/* the toast text for this item */).toBeVisible();
const row = page.getByRole('listitem').filter({ hasText: gear });
await expect(row).toContainText(/* the due badge for 2 days */);
```

</details>

<details>
  <summary>Solution: the rent step</summary>

```ts
// apps/gearbox-e2e/src/rent.spec.ts
await page.getByLabel('Days').fill('2');
await page.getByRole('button', { name: 'Rent' }).click();

await expect(page).toHaveURL(/\/rentals/);
await expect(page.getByText(`Rented ${gear} for 2 day(s)`)).toBeVisible();
const row = page.getByRole('listitem').filter({ hasText: gear });
await expect(row).toContainText('Due in 2 days');
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent` → `1 passed`.

## 4. Run it against the slow API ten times

`npm run e2e:slow` starts the API with `GEARBOX_DELAY_MS=400`, so every response takes 400 ms longer, and it skips the Nx cache. Arguments after `--` go to Playwright.

```bash
npm run e2e:slow -- --repeat-each=10 rent
```

Checkpoint: `npm run e2e:slow -- --repeat-each=10 rent` → `10 passed` (about 10 seconds on a laptop).

If a repeat is red, read which assertion timed out first. That line waits for something your test did not wait for.

Now see what the retrying assertions do for you. Replace the last line of the test, `await expect(row).toContainText('Due in 2 days');`, with a one-shot read, and run both commands:

```ts
// apps/gearbox-e2e/src/rent.spec.ts
expect(await row.isVisible()).toBe(true);
```

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent
npm run e2e:slow -- --repeat-each=10 rent
```

Checkpoint: the second command → `10 failed`, each with `Expected: true` and `Received: false`.

On the normal API the first command passes on most machines, so the test looks fine on your laptop. `isVisible()` reads the page at that instant, and on the slow API the list of rentals has not arrived yet. `await expect(row)…` retries for up to 5 seconds instead. Put the retrying assertion back.

Checkpoint: `npm run e2e:slow -- --repeat-each=10 rent` with the retrying assertion restored → `10 passed`.

## 5. Break it

Break the rent dialog so _Rent_ does nothing. In `libs/ui/src/lib/rent-dialog.ts`, replace the `this.rent.emit({ ... })` line in `submit` with `void 0;`. Run the spec on the normal API. Then put the line back by hand (undo in your editor) and run it again. Do not restore the file with `git checkout`: that would also discard your changes from exercise 04b.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent` with the break → `1 failed`, with `Expected pattern: /\/rentals/` and `Received string:  "http://localhost:4200/items/33"`; restored → `1 passed`.

<!-- exercise-nav -->

---

[« 09c Locators](09c-locators.md) · [Index](README.md) · [10b Page objects + fixture »](10b-page-objects-fixture.md)
