<!-- exercise-nav-top -->
[« 10a Rent journey](10a-rent-journey.md) · [Index](README.md) · [11a Network mocking »](11a-network-mocking.md)

# Exercise: Page objects + fixture

A spec should read like the story and say nothing about how the page is built. Page objects hold locators and actions, and every assertion stays in the spec. This time we'll move the steps of the rent journey into a page object, a component object for one catalog row, and a fixture that signs in for us.

## Goal

Readable specs are a matter of structure: locators and actions go into page objects and fixtures, assertions stay in the spec.

## 1. Write the component object

A catalog row appears forty times, so it gets its own object. It is built from a root locator, and every locator inside it is relative to that root. Create the new file `apps/gearbox-e2e/src/pages/item-row.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox-e2e/src/pages/item-row.ts
import type { Locator } from '@playwright/test';

export class ItemRow {
  constructor(private readonly root: Locator) {}

  /* a method that returns the link inside the root */

  /* an async action that clicks that link */
}
```

Write the two methods and name them after what the user sees and does: `link()` returns the link of the row as a locator, `open()` clicks it.

<details>
  <summary>Solution: ItemRow</summary>

```ts
// apps/gearbox-e2e/src/pages/item-row.ts
import type { Locator } from '@playwright/test';

/** One item card in the catalog list, scoped by its root locator. Locators and actions only. */
export class ItemRow {
  constructor(private readonly root: Locator) {}

  link(): Locator {
    return this.root.getByRole('link');
  }

  async open(): Promise<void> {
    await this.link().click();
  }
}
```

</details>

Checkpoint: `npx tsc --noEmit -p apps/gearbox-e2e/tsconfig.json` → no output.

## 2. Write the page object

The page object knows the search box and the list. Create the new file `apps/gearbox-e2e/src/pages/catalog-page.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox-e2e/src/pages/catalog-page.ts
import type { Locator, Page } from '@playwright/test';
import { ItemRow } from './item-row';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  /* an action that opens /catalog */

  /* an action that types a term into the field labelled "Search gear" */

  /* a method that returns all rows as one locator */

  /* a method that returns an ItemRow for the row that contains a name */
}
```

Write the four methods with these names. Exercise 11a calls the first two.

| Method | What it does |
| --- | --- |
| `goto()` | opens `/catalog` |
| `search(term)` | types the term into the field labelled `Search gear` |
| `rows()` | returns all list items as one locator, so the spec can assert on the list itself |
| `row(name)` | returns an `ItemRow` for the list item that contains the name |

<details>
  <summary>Solution: CatalogPage</summary>

```ts
// apps/gearbox-e2e/src/pages/catalog-page.ts
import type { Locator, Page } from '@playwright/test';
import { ItemRow } from './item-row';

/** The catalog (`/catalog`). Locators and user actions only, no assertions. */
export class CatalogPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/catalog');
  }

  async search(term: string): Promise<void> {
    await this.page.getByLabel('Search gear').fill(term);
  }

  rows(): Locator {
    return this.page.getByRole('listitem');
  }

  row(name: string): ItemRow {
    return new ItemRow(this.rows().filter({ hasText: name }));
  }
}
```

</details>

Checkpoint: `npx tsc --noEmit -p apps/gearbox-e2e/tsconfig.json` → no output.

## 3. Provide it through a fixture

A fixture is setup the test asks for by name. This one signs in as the member, waits for the catalog and hands over a `CatalogPage`. The wait is an assertion, and it lives in the fixture, not in the page object. Create the new file `apps/gearbox-e2e/src/fixtures.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox-e2e/src/fixtures.ts
import { test as base, expect } from '@playwright/test';
import { CatalogPage } from './pages/catalog-page';

export const test = base.extend<{ catalogPage: CatalogPage }>({
  catalogPage: async ({ page }, use) => {
    /* sign in as the member and wait for the catalog */
    await use(/* a CatalogPage for this page */);
  },
});

export { expect };
```

Fill in the two gaps: the sign-in steps from your `rent.spec.ts`, ending with the wait for the `/catalog` URL, and a `new CatalogPage(page)` for `use`.

<details>
  <summary>Solution: fixtures.ts</summary>

```ts
// apps/gearbox-e2e/src/fixtures.ts
import { test as base, expect } from '@playwright/test';
import { CatalogPage } from './pages/catalog-page';

export const test = base.extend<{ catalogPage: CatalogPage }>({
  // Signs in as the member and hands over the catalog.
  catalogPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('member');
    await page.getByLabel('Password').fill('member');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/catalog/);

    await use(new CatalogPage(page));
  },
});

export { expect };
```

</details>

> [!NOTE]
> Two more objects are already in `apps/gearbox-e2e/src/pages/`: `ItemsPage` and `RentalsPage`. Leave them alone for now, exercise 12c uses them.

Checkpoint: `npx tsc --noEmit -p apps/gearbox-e2e/tsconfig.json` → no output.

## 4. Use the fixture in the spec

In `rent.spec.ts`, import `test` and `expect` from `./fixtures` instead of `@playwright/test` and ask for `catalogPage` in the test signature, next to `page`. Delete the sign-in steps, and replace the search and open steps with `catalogPage.search(gear)`, an assertion on `catalogPage.rows()` and `catalogPage.row(gear).open()`. The rest of the spec stays as it was.

<details>
  <summary>Solution: rent.spec.ts after the refactor</summary>

```ts
// apps/gearbox-e2e/src/rent.spec.ts
// simplified: the GEAR list is left out
import { test, expect } from './fixtures';

/* GEAR list as before */

test('a member finds an item and rents it', async ({ page, catalogPage }, testInfo) => {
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
```

</details>

Checkpoint: `grep -rn "new .*Page(" apps/gearbox-e2e/src/*.spec.ts` → no output.

Checkpoint: `npm run e2e:slow -- --repeat-each=10 rent` → `10 passed`.

## 5. Break it

Make the object wrong on purpose. In `item-row.ts` change the role of the link locator from `'link'` to `'button'`, and run the spec with a short timeout so you do not wait 30 seconds. Then change it back and run the slow ten again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rent --timeout=5000` with the break → `1 failed`, with `waiting for getByRole('listitem').filter({ hasText: 'Cordless drill' }).getByRole('button')` and a stack line in `pages/item-row.ts`; restored, `npm run e2e:slow -- --repeat-each=10 rent` → `10 passed`.

Look at where the failure pointed. The object turns a wrong locator into one line to fix, in one place.

Review: what did the fixture remove from the spec? What would you not hide in a page object?

<details>
  <summary>Answer: what moves and what stays</summary>

The fixture removed the sign-in steps, the same five lines that every spec would otherwise repeat. The page object removed the locators for the search box and the list. Assertions stay in the spec, so the failure points at the line that states the expectation. Waits that matter to the story (the URL, the toast) also stay visible in the spec.

Self-score: 1 point for each of "sign-in steps", "locators" and "assertions stay in the spec".

</details>

## 6. BONUS: a seeded rental and the class-field trap

> [!NOTE]
> Optional. For when you finish early.

**A fixture with teardown.** Tests should not depend on what earlier tests left behind. The API has no endpoint that creates items, but it does let a member rent one. In a new file `apps/gearbox-e2e/src/seeded-rental.spec.ts`, write a fixture `seededRental` that signs in through the `request` fixture, rents item `20 + testInfo.repeatEachIndex` for three days, hands the rental over, and returns the rental through the API after `use(...)`. Then write a test that asks for `seededRental` and `catalogPage` (it signs the browser in as the member), opens `/rentals` with `page.goto`, and asserts that the list shows the rented item with "Due in 3 days".

<details>
  <summary>Solution: the seededRental fixture and its test</summary>

```ts
// apps/gearbox-e2e/src/seeded-rental.spec.ts
import { test as base, expect } from './fixtures';

type Rental = { id: number; itemName: string };

export const test = base.extend<{ seededRental: Rental }>({
  seededRental: async ({ request }, use, testInfo) => {
    const login = await request.post('/api/auth/login', {
      data: { username: 'member', password: 'member' },
    });
    const { token } = await login.json();
    const headers = { Authorization: `Bearer ${token}` };
    // one item per repeat: a rented item stays rented
    const created = await request.post('/api/rentals', {
      data: { itemId: 20 + testInfo.repeatEachIndex, days: 3 },
      headers,
    });
    expect(created.status()).toBe(201);
    const rental: Rental = await created.json();

    await use(rental);

    await request.post(`/api/rentals/${rental.id}/return`, { headers });
  },
});

// catalogPage is only asked for: it signs the browser in.
test('a seeded rental shows up in the rentals list', async ({ page, catalogPage: _signedIn, seededRental }) => {
  await page.goto('/rentals');

  const row = page.getByRole('listitem').filter({ hasText: seededRental.itemName });
  await expect(row).toContainText('Due in 3 days');
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium seeded-rental --repeat-each=3` → `3 passed`.

**The class-field trap.** Assign locators inside methods, not in class fields that read a constructor parameter property. Playwright 1.65 follows `useDefineForClassFields`, and the Nx base target is `es2015`, so the trap stays hidden until someone raises the target.

1. Create the new file `apps/gearbox-e2e/src/pages/heading-page.ts` with `readonly h1 = this.page.locator('h1');` after a `constructor(private readonly page: Page) {}`, and a spec `heading-trap.spec.ts` that opens `/` and asserts that `h1` contains "Welcome".
2. Run it. It passes.
3. Add `"target": "ES2022"` to `compilerOptions` in `apps/gearbox-e2e/tsconfig.json` and run it again.
4. Fix it by assigning `h1` in the constructor body.
5. Remove the `target` line.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium heading-trap` with `"target": "ES2022"` → `1 failed`, with `TypeError: Cannot read properties of undefined (reading 'locator')`; fixed → `1 passed`.

<!-- exercise-nav -->

---

[« 10a Rent journey](10a-rent-journey.md) · [Index](README.md) · [11a Network mocking »](11a-network-mocking.md)
