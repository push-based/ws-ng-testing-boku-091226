<!-- exercise-nav-top -->
[« 09a First Playwright run](09a-first-playwright-run.md) · [Index](README.md) · [09c Locators »](09c-locators.md)

# Exercise: Projects

A Playwright project is a named set of options, so one spec file can run as a desktop browser and as a phone without being copied. Let's add a mobile project to the config and tell `getByTestId` which attribute to read.

## Goal

Same specs, another browser, another device, no copies: you'll know how to set that up.

> [!NOTE]
> `--list` prints the tests Playwright would run. It starts no browser and no server, so it shows names only and is never proof that a test passes.

## 1. See which projects exist

The generator wrote three projects. List what they would run. `-c` points Playwright at the config, so the command runs from the repository root:

```bash
npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts
```

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts` → `Total: 12 tests in 2 files`, with every test listed under `[chromium]`, `[firefox]` and `[webkit]`.

Three projects times four tests is twelve. Only Chromium is installed here, which is why we keep passing `--project=chromium`.

## 2. Add a mobile project

The config has a commented-out block for mobile browsers. Chromium can emulate a phone, so `devices['Pixel 5']` needs no extra download. Add a project for it below the `webkit` entry. Name it `mobile-chrome`: the commented-out name `Mobile Chrome` has a space, and exercise 11b uses this name. Leave the `Mobile Safari` entry in the comment: it needs WebKit.

<details>
  <summary>Skeleton: the mobile project entry</summary>

```ts
// apps/gearbox-e2e/playwright.config.mts
/* inside projects: [ ... ] */
{
  name: /* a name without spaces */,
  use: { ...devices[/* the Pixel 5 entry */] },
},
```

</details>

<details>
  <summary>Solution: the mobile-chrome project</summary>

```ts
// apps/gearbox-e2e/playwright.config.mts
/* inside projects: [ ... ], after the webkit entry */
{
  name: 'mobile-chrome',
  use: { ...devices['Pixel 5'] },
},
```

</details>

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts --project=chromium --project=mobile-chrome` → `Total: 8 tests in 2 files`, listed under `[chromium]` and `[mobile-chrome]`.

Now run it. This time we do not need `--list`, so go through Nx:

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=mobile-chrome` → `4 passed`.

## 3. Choose the test-id attribute

`getByTestId('rent')` looks for `data-testid="rent"` by default. Many teams pick another attribute, and Playwright lets you say which one. Set `testIdAttribute` to `data-test` in the shared `use` block of the config.

Then prove it with a throwaway spec. `page.setContent(html)` replaces the page with the HTML you pass, so the probe needs no route of the app. Create the new file `apps/gearbox-e2e/src/test-id.spec.ts` with this content:

```ts
// apps/gearbox-e2e/src/test-id.spec.ts
import { test, expect } from '@playwright/test';

test('getByTestId reads the configured attribute', async ({ page }) => {
  await page.setContent('<button data-test="rent-button">Rent</button>');
  await expect(page.getByTestId('rent-button')).toBeVisible();
});
```

<details>
  <summary>Solution: the testIdAttribute line</summary>

```ts
// apps/gearbox-e2e/playwright.config.mts
/* inside the shared use: { ... } block; keep the lines that are there */
testIdAttribute: 'data-test',
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium test-id` → `1 passed`.

## 4. Break it

Change `data-test=` to `data-testid=` in the throwaway spec and run it again. The page now uses the default attribute, which the config no longer reads. Write down first which one you expect: a timeout, a strict-mode error, or `element(s) not found`? Then run it, change it back and run it once more.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium test-id` with the break → `1 failed`, with `Locator: getByTestId('rent-button')` and `element(s) not found`; restored → `1 passed`.

Delete `apps/gearbox-e2e/src/test-id.spec.ts`. It was a probe, not a test worth keeping.

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts --project=chromium --project=mobile-chrome` → `Total: 8 tests in 2 files`.

## 5. BONUS: a project you only run on request

> [!NOTE]
> Optional. For when you finish early.

Add `default: false` to the `mobile-chrome` project. A plain `--list` stops showing it, and `--project=mobile-chrome` still selects it. Remove the line again if you want the mobile project in every run.

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts` with `default: false` → `Total: 12 tests in 2 files`, and no `[mobile-chrome]` line.

Checkpoint: `npx playwright test --list -c apps/gearbox-e2e/playwright.config.mts --project=mobile-chrome` → `Total: 4 tests in 2 files`.

<!-- exercise-nav -->

---

[« 09a First Playwright run](09a-first-playwright-run.md) · [Index](README.md) · [09c Locators »](09c-locators.md)
