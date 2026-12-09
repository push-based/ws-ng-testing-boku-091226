<!-- exercise-nav-top -->
[« 09b Projects](09b-projects.md) · [Index](README.md) · [10a Rent journey »](10a-rent-journey.md)

# Exercise: Locators

A test that finds elements the way a user does, by role, label and visible text, survives a redesign. A test that finds them by CSS class breaks when someone renames the class. We're going to rewrite a brittle spec from the second kind into the first.

## Goal

Locators that survive a redesign: role, label and text instead of CSS.

> [!TIP]
> The locator ladder, from the top: `getByRole` with a name, then `getByLabel` for form controls, then `getByText`, then `getByTestId`. CSS comes last. Start at the top and only step down when the element has nothing user-facing to find it by.

## 1. Find the user-facing handle for each CSS hook

Open `apps/gearbox-e2e/src/catalog-legacy.spec.ts`. It reaches the page through six CSS hooks: `.login-form input[type="text"]`, `.login-form input[type="password"]`, `button.btn-primary`, `.search-box input`, `.catalog-list > li` and `.item-name a`. Before you type anything, write down for each one what a user would call it.

<details>
  <summary>Answer: a user-facing handle for each CSS hook</summary>

| CSS hook                             | What the user sees             | Locator                                          |
| ------------------------------------ | ------------------------------ | ------------------------------------------------ |
| `.login-form input[type="text"]`     | a field labelled "Username"    | `getByLabel('Username')`                         |
| `.login-form input[type="password"]` | a field labelled "Password"    | `getByLabel('Password')`                         |
| `button.btn-primary`                 | a button named "Log in"        | `getByRole('button', { name: 'Log in' })`        |
| `.search-box input`                  | a field labelled "Search gear" | `getByLabel('Search gear')`                      |
| `.catalog-list > li`                 | list items                     | `getByRole('listitem')`                          |
| `.item-name a`                       | a link named after the item    | `getByRole('link', { name: '35mm prime lens' })` |

Self-score: 1 point per row you got without looking. 5 or more of 6 means you can read a page like Playwright does. If `.catalog-list > li` was hard, ask what that says about the page: the list has no name, so `listitem` is all we have.

</details>

Checkpoint: six rows on your paper, each with what the user sees and a locator, and at least 5 of 6 match the answer below.

## 2. Rewrite the login

Replace the three login lines in `beforeEach` with label and role locators. Replace `page.waitForSelector('.catalog-list')` with a retrying assertion that the "Catalog" heading is visible.

For the button, try text first: `page.getByText('Log in').click()`. Run the file and read the error. The slides showed you this one. Now predict the next one: does `page.getByText('Log in', { exact: true })` fix it? Write your guess down, run it, then fix the line with a role and a name.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-legacy` with `getByText('Log in')` → `strict mode violation: getByText('Log in') resolved to 2 elements`, listing `<a href="/login" ...>` and `<button type="submit" ...>`.

Checkpoint: the same command with `getByText('Log in', { exact: true })` → the run fails again. Compare the output with your guess, then open the answer.

<details>
  <summary>Answer: why exact text does not help</summary>

The error stays: `strict mode violation: getByText('Log in', { exact: true }) resolved to 2 elements`. The link in the page header and the button in the form both have exactly the text "Log in". `exact: true` only stops substring matches, so both elements still match. Playwright refuses to guess which one you mean: that is strict mode, and it kept you from clicking the header link. The role tells the two apart, so `getByRole('button', { name: 'Log in' })` finds only the button.

</details>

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

## 3. Rewrite the three tests

Rewrite each test with the handles from step 1, and turn `expect(await ….count())` into a retrying assertion. Three tests, three jobs:

- `lists the gear`: 40 list items, and the first one contains "Mirrorless body".
- `search narrows the list`: after searching for "tent", one list item that contains "Two-person tent".
- `opens an item`: click the link named "35mm prime lens" and check the level 1 heading says the same.

The comment above `test.describe` says the selectors are tied to CSS. Once you are done that is no longer true: delete it, and rename the block from `catalog (legacy selectors)` to `catalog`.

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

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` → `4 passed`.

## 4. Break it: rename the CSS

Now the test of the test. The patch `trainer/rename-css.patch` renames five CSS classes in the app (`login-form`, `btn-primary`, `catalog-list`, `search-box`, `item-name`) and touches no spec. Commit your spec first, so that `git show HEAD~1:…` further down can still find the old version, then apply the patch:

```bash
git add apps/gearbox-e2e/src/catalog-legacy.spec.ts && git commit -m "Rewrite the legacy catalog spec"
git apply trainer/rename-css.patch
```

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` with the rename → `4 passed`.

Your spec never mentioned a class, so the rename cannot reach it. To see what it saved you from, restore the old spec next to the new one and run it:

```bash
git show HEAD~1:apps/gearbox-e2e/src/catalog-legacy.spec.ts > apps/gearbox-e2e/src/catalog-before.spec.ts
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-before --timeout=5000
```

> [!NOTE]
> `HEAD~1` is the commit before your rewrite. If you did not commit, use `git show HEAD:apps/gearbox-e2e/src/catalog-legacy.spec.ts` instead.

Checkpoint: the second command → `3 failed`, each one `waiting for locator('.login-form input[type="text"]')`.

Delete `apps/gearbox-e2e/src/catalog-before.spec.ts`, undo the rename with `git apply -R trainer/rename-css.patch`, and run the suite again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` restored → `4 passed`.

Review: which locator was hardest to write without CSS, and what does that say about the page? What did the strict-mode error protect you from?

<!-- exercise-nav -->

---

[« 09b Projects](09b-projects.md) · [Index](README.md) · [10a Rent journey »](10a-rent-journey.md)
