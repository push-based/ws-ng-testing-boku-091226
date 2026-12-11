<!-- exercise-nav-top -->
[« 09b Projects](09b-projects.md) · [Index](README.md) · [10a Rent journey »](10a-rent-journey.md)

# Exercise: Locators

A test that finds elements the way a user does, by role, label and visible text, survives a redesign. A test that finds them by CSS class breaks when someone renames the class. We're going to rewrite a brittle spec from the second kind into the first.

## Goal

Locators that survive a redesign: role, label and text instead of CSS.

> [!TIP]
> The locator ladder, from the top: `getByRole` with a name, then `getByLabel` for form controls, then `getByText`, then `getByTestId`. CSS comes last. Start at the top and only step down when the element has nothing user-facing to find it by.

## 1. Break it first: rename the CSS

The patch `trainer/rename-css.patch` renames five CSS classes in the app (`login-form`, `btn-primary`, `catalog-list`, `search-box`, `item-name`) and touches no spec. A redesign does exactly this. Apply it and run the spec:

```bash
git apply trainer/rename-css.patch
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-legacy --timeout=5000
```

Checkpoint: the second command → `3 failed`, each one `waiting for locator('.login-form input[type="text"]')`.

For a user nothing changed: the login page looks and works as before. For every failed test Playwright saves the page as it saw it. Open `dist/.playwright/apps/gearbox-e2e/test-output/catalog-legacy-catalog-legacy-selectors-lists-the-gear-chromium/error-context.md` and read the "Page snapshot" section. Every element is listed with its role and its name. These are the handles a user has, and no class name is among them.

Checkpoint: `grep -E "textbox|button" dist/.playwright/apps/gearbox-e2e/test-output/catalog-legacy-catalog-legacy-selectors-lists-the-gear-chromium/error-context.md` → three lines: `textbox "Username"`, `textbox "Password"` and `button "Log in"`.

## 2. Rewrite the login

Open `apps/gearbox-e2e/src/catalog-legacy.spec.ts`. Replace the three login lines in `beforeEach` with the handles from the snapshot. A text box takes its name from its label, so `getByLabel('Username')` finds it. Replace `page.waitForSelector('.catalog-list')` with a retrying assertion that the "Catalog" heading is visible.

For the button, try text first: `page.getByText('Log in').click()`. Run the file and read the error.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-legacy --timeout=5000` with `getByText('Log in')` → `strict mode violation: getByText('Log in') resolved to 2 elements`, listing `<a href="/login" ...>` and `<button type="submit" ...>`.

Now try `page.getByText('Log in', { exact: true })` and run it again.

Checkpoint: the same command with `getByText('Log in', { exact: true })` → the same violation: `resolved to 2 elements`.

The link in the page header and the button in the form both have exactly the text "Log in". `exact: true` only stops substring matches, so both still match. Playwright refuses to guess which one you mean: that is strict mode, and it kept you from clicking the header link. Each line of the error ends with `aka getByRole(...)`, Playwright's own suggestion for that element. Use the one for the button.

<details>
  <summary>Skeleton: the beforeEach block</summary>

```ts
// apps/gearbox-e2e/src/catalog-legacy.spec.ts
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page./* label "Username" */.fill('member');
  await page./* label "Password" */.fill('member');
  await page./* role button, name "Log in" */.click();
  await expect(/* the heading named "Catalog" */).toBeVisible();
});
```

</details>

<details>
  <summary>Solution: beforeEach</summary>

```ts
// apps/gearbox-e2e/src/catalog-legacy.spec.ts
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Catalog' })).toBeVisible();
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-legacy --timeout=5000` → still `3 failed`, but the login works now: the failures moved to `waiting for locator('.search-box input')`, `waiting for locator('.catalog-list > li:nth-child(2) a')` and `Expected: > 30`, `Received: 0`.

## 3. Rewrite the three tests

The tests now fail on the catalog page, so the snapshot shows the catalog. Open `dist/.playwright/apps/gearbox-e2e/test-output/catalog-legacy-catalog-legacy-selectors-opens-an-item-chromium/error-context.md` and find the search field, the list items and the item links in it.

Rewrite each test with these handles, and turn `expect(await ….count())` into a retrying assertion. Three tests, three jobs:

- `lists the gear`: 40 list items, and the first one contains "Mirrorless body".
- `search narrows the list`: after searching for "tent", one list item that contains "Two-person tent".
- `opens an item`: click the link named "35mm prime lens" and check the level 1 heading says the same.

The comment above `test.describe` says the selectors are tied to CSS. Once you are done that is no longer true: delete it, and rename the block from `catalog (legacy selectors)` to `catalog`.

<details>
  <summary>Hint: a user-facing handle for each CSS hook</summary>

| CSS hook                             | What the user sees             | Locator                                          |
| ------------------------------------ | ------------------------------ | ------------------------------------------------ |
| `.login-form input[type="text"]`     | a field labelled "Username"    | `getByLabel('Username')`                         |
| `.login-form input[type="password"]` | a field labelled "Password"    | `getByLabel('Password')`                         |
| `button.btn-primary`                 | a button named "Log in"        | `getByRole('button', { name: 'Log in' })`        |
| `.search-box input`                  | a field labelled "Search gear" | `getByLabel('Search gear')`                      |
| `.catalog-list > li`                 | list items                     | `getByRole('listitem')`                          |
| `.item-name a`                       | a link named after the item    | `getByRole('link', { name: '35mm prime lens' })` |

The list has no name, so `listitem` is all we have for it.

</details>

<details>
  <summary>Solution: the three tests</summary>

```ts
// apps/gearbox-e2e/src/catalog-legacy.spec.ts
test('lists the gear', async ({ page }) => {
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(40);
  await expect(items.first()).toContainText('Mirrorless body');
});

test('search narrows the list', async ({ page }) => {
  await page.getByLabel('Search gear').fill('tent');
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(1);
  await expect(items).toContainText('Two-person tent');
});

test('opens an item', async ({ page }) => {
  await page.getByRole('link', { name: '35mm prime lens' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('35mm prime lens');
});
```

</details>

Checkpoint: `grep -cE "locator\('|page\.(click|fill)\(" apps/gearbox-e2e/src/catalog-legacy.spec.ts` → `0`.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` → `4 passed`, with the renamed classes still in the app.

## 4. Undo the rename

The spec is green on the redesigned app. Put the old class names back and run it again:

```bash
git apply -R trainer/rename-css.patch
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium
```

Checkpoint: the second command → `4 passed`.

The same spec passes with both sets of class names, because it never mentions one. The CSS version broke on a change no user could see.

<!-- exercise-nav -->

---

[« 09b Projects](09b-projects.md) · [Index](README.md) · [10a Rent journey »](10a-rent-journey.md)
