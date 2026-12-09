<!-- exercise-nav-top -->
[« 11c Debug a broken suite](11c-debug-broken-suite.md) · [Index](README.md) · [12b Run it like CI »](12b-run-like-ci.md)

# Exercise: Flake hunt

A flaky test is green on every laptop and red in CI now and then, and a retry that passes hides it. We're going to reproduce a flaky spec with the jittery API and fix it, fix a second spec that only fails because of today's date, and make a passing retry count as a failure.

## Goal

Flaky tests get a cause and a fix, not a retry: you reproduce one, repair it, and stop passing retries from hiding the next.

The specs of this exercise are already in the repo, and the test counts include the two setup tests from 11b.

> [!WARNING]
> `reuseExistingServer` is on. A leftover API on port 3333 is reused silently and ignores `GEARBOX_JITTER`, so you would see all green and learn nothing. Check with `npm run doctor` before you start: it must print `✔ Port 3333 free`. Plain `npx playwright test -c apps/gearbox-e2e/playwright.config.mts` can leave the API running after the run, `nx e2e` does not.

> [!TIP]
> Nx caches a green run. Use `npm run e2e:jitter`: it skips the cache, and it starts the API with `GEARBOX_JITTER=1`, which delays about a third of `GET /api/items` calls by 200 to 800 ms. The plain `nx e2e` commands below are cached too: if a run prints no test counts, repeat it with `--skip-nx-cache` after `gearbox-e2e`.

## 1. Switch the two specs on and get a baseline

Two specs wait in `apps/gearbox-e2e/src/flake-hunt/`. They end in `.hunt.ts`, and Playwright only collects `*.spec.ts` and `*.test.ts` files. Rename them.

```bash
git mv apps/gearbox-e2e/src/flake-hunt/catalog-filter.hunt.ts apps/gearbox-e2e/src/flake-hunt/catalog-filter.spec.ts
git mv apps/gearbox-e2e/src/flake-hunt/due-badge.hunt.ts apps/gearbox-e2e/src/flake-hunt/due-badge.spec.ts
```

Run the catalog spec 20 times on the normal API. This is what a laptop that runs nothing else sees. On a busy machine a repeat can already fail here: that is the same flake, showing early.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium --repeat-each=20 catalog-filter` → `22 passed` (20 repeats and 2 setup tests).

Run the due-badge spec once:

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium due-badge` → `1 failed`, `2 passed`, with `Expected substring: "Overdue by 2 days"` and `Received string:    "Mirrorless bodyOverdue by N days Return "`, where `N` grows by one every day.

That one is not flaky: it fails every day except one. Park it for step 6.

## 2. Reproduce the flaky run

Now run the catalog spec against the API with random delays:

```bash
npm run e2e:jitter -- --repeat-each=20 catalog-filter
```

Checkpoint: `npm run e2e:jitter -- --repeat-each=20 catalog-filter` → between 2 and 12 `failed` out of 20 on every run (on average about 37 % of the repeats fail).

> [!NOTE]
> Nx may add "Nx detected a flaky task". That is Nx noticing the same inputs gave a different result. Playwright's own `flaky` label is what we use below.

## 3. Read the failing assertion

Open the first failure in the output, or run `npx playwright show-report dist/.playwright/apps/gearbox-e2e/playwright-report`. Then look at the lines before the failing one in `catalog-filter.spec.ts`. Find the line that waits for a fixed time and the line that reads the page once, and name the row of the cause table on the slides: which root cause is this?

Checkpoint: `npm run e2e:jitter -- --repeat-each=20 catalog-filter` → the error is `expect(received).toHaveLength(expected)` with `Expected length: 8` and `Received length: 40` (or `0`, when the list is still loading).

<details>
  <summary>Answer: the cause and its row in the taxonomy</summary>

The spec selects a category, waits 200 ms with `waitForTimeout`, and reads the headings once with `allInnerTexts()`. On a normal API the list refreshes within a few milliseconds, so 200 ms is enough. When the jitter delays the request by 200 ms or more, the list still shows all 40 items when the spec reads it.

Row: **Timing / async wait** (a sleep plus a one-shot read). The cure is a web-first assertion. Self-score: 1 point for the sleep, 1 point for the one-shot read, 1 point for the row.

</details>

## 4. Make a passing retry count as a failure

Playwright reports a test that fails and then passes on retry as _flaky_, and the run still counts as green: it exits with 0, and that is all a CI job looks at. Prove it on the broken spec, with enough retries that a repeat is unlikely to stay red:

```bash
npm run e2e:jitter -- --repeat-each=20 --retries=8 catalog-filter
```

Checkpoint: `npm run e2e:jitter -- --repeat-each=20 --retries=8 catalog-filter` → the summary shows `N flaky` and `M passed`, and Nx ends with `Successfully ran target e2e`.

Now set `failOnFlakyTests: true` in `apps/gearbox-e2e/playwright.config.mts`, right after `...nxE2EPreset(...)`, and run the same command again.

<details>
  <summary>Solution: failOnFlakyTests in the config</summary>

```ts
// apps/gearbox-e2e/playwright.config.mts
// simplified: only the start of the config
export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  /* A test that fails and then passes on retry is reported as flaky. Fail the run for it. */
  failOnFlakyTests: true,
  /* ... */
});
```

</details>

Checkpoint: the same command → still `N flaky`, but now Nx ends with `Running target e2e for project gearbox-e2e and 2 tasks it depends on failed`.

The Nx preset retries twice in CI. Without this setting a flake would show up as a green job.

## 5. Fix the wait

Replace the sleep and the one-shot read with a retrying assertion: the number of level 2 headings becomes 8. Delete the `waitForTimeout` line.

<details>
  <summary>Skeleton: the retrying assertion</summary>

```ts
// apps/gearbox-e2e/src/flake-hunt/catalog-filter.spec.ts
await page.getByLabel('Category').selectOption('tools');

await expect(page.getByRole('heading', { level: 2 })).toHaveCount(/* how many tools */);
```

</details>

<details>
  <summary>Solution: catalog-filter.spec.ts</summary>

```ts
// apps/gearbox-e2e/src/flake-hunt/catalog-filter.spec.ts
import { test, expect } from '@playwright/test';

test('the category filter narrows the catalog', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('member');
  await page.getByLabel('Password').fill('member');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/catalog/);

  await page.getByLabel('Category').selectOption('tools');

  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(8);
});
```

</details>

Checkpoint: `npm run e2e:jitter -- --repeat-each=20 catalog-filter` → `22 passed`.

## 6. Fix the date

The due-badge spec mocks three rentals with fixed due dates and expects "Overdue by 2 days", "Due today" and "Due in 6 days". Those labels are right only on 18 November 2026. The badge compares the due day with the browser's clock, so the cure is to fix the browser's clock: `page.clock.setFixedTime(...)` makes `new Date()` return that time while timers keep running. Call it before the first navigation.

> [!NOTE]
> Fixing the clock does not move the API's seeded data. With the real seeded rentals and the clock fixed to 18 November, the labels come out wrong, because the seeded due dates move with the day the API starts. That is why this spec mocks its rentals: fixed data and a fixed date together.

<details>
  <summary>Solution: the fixed clock</summary>

```ts
// apps/gearbox-e2e/src/flake-hunt/due-badge.spec.ts
// simplified: the mocked rentals and the sign-in steps are left out
test('due badges follow the due date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-18T12:00:00Z'));
  await page.route('**/api/rentals', (route) => route.fulfill({ json: [/* the three mocked rentals, unchanged */] }));
  /* sign in, go to /rentals, assert the three labels, unchanged */
});
```

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium due-badge` → `3 passed` (2 setup tests and the spec).

## 7. Prove it

Run both specs 20 times against the jittery API, with two retries allowed and `failOnFlakyTests` on. A retry that was needed would still fail the run.

Checkpoint: `npm run e2e:jitter -- --repeat-each=20 --retries=2 flake-hunt` → `42 passed`, no `flaky`.

Review: which row of the cause table was it, and which of your first guesses was never the cause?

## 8. BONUS: shuffle

> [!NOTE]
> Optional. For when you finish early.

Run the whole suite in random order with one worker. A red order is reproduced by passing its seed: `--shuffle=<seed>`. A suite that is green in one order and red in another has tests that share state.

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium --shuffle --workers=1
```

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium --shuffle --workers=1` → `Running 15 tests using 1 worker, shuffle seed …` and `15 passed`.

<!-- exercise-nav -->

---

[« 11c Debug a broken suite](11c-debug-broken-suite.md) · [Index](README.md) · [12b Run it like CI »](12b-run-like-ci.md)
