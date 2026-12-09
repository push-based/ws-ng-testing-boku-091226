<!-- exercise-nav-top -->
[« 08b Kill the survivors (bonus)](08b-kill-the-survivors.md) · [Index](README.md) · [09b Projects »](09b-projects.md)

# Exercise: First Playwright run

A one-shot read of the page passes when the page is quick and fails when it is not. In this exercise we'll run the Gearbox E2E suite through Nx, read which targets Nx inferred for us, and replace the one assertion in the generated spec that reads the page only once.

## Goal

You start an end-to-end run yourself, and you can tell an assertion that retries from one that reads the page once.

The counts on Day 3 assume that `apps/gearbox-e2e/src/price.spec.ts` is gone, as after exercise 01c. If you skipped 01c, delete the file now.

> [!NOTE]
> `nx e2e` starts the API (port 3333) and the app (port 4200) itself and stops them after the run, so every run starts with fresh data. A running `npm start` is reused instead, with the data it holds from earlier runs: a rented item stays rented. If a Day 3 test fails on data you did not expect, stop `npm start` and run it again.

> [!TIP]
> Nx hides the output of a task that passed unless you ask for it. Every `nx e2e` command on Day 3 carries `--output-style=stream`, so you see Playwright's own summary line.

> [!WARNING]
> When a run fails in an interactive terminal, Playwright serves its HTML report and waits ("Serving HTML report at http://localhost:9323. Press Ctrl+C to quit"). That is the generated config at work (`open: 'on-failure'`). Press `Ctrl+C` and carry on, or start the command with `PLAYWRIGHT_HTML_OPEN=never`.

## 1. Run the suite

Before we change anything we want to know what green looks like. Run one browser only: Firefox and WebKit are not installed on your machine.

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium
```

> [!NOTE]
> The `--` matters. Without it Nx swallows `--project=chromium` and Playwright runs every project in the config, two of which have no browser.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` → `4 passed`.

The report is written to `dist/.playwright/apps/gearbox-e2e/playwright-report/`. Check that the file exists:

Checkpoint: `ls dist/.playwright/apps/gearbox-e2e/playwright-report/index.html` → the path is printed.

## 2. Name the targets Nx inferred

`apps/gearbox-e2e/project.json` has an empty `targets` object, yet `nx e2e` works. The `@nx/playwright` plugin reads `playwright.config.mts` and adds the targets. Print their names:

```bash
npx nx show project gearbox-e2e --json | node -p "Object.keys(JSON.parse(require('fs').readFileSync(0, 'utf8')).targets).join('\n')"
```

Checkpoint: the command above → `e2e`, `e2e-ci--src/catalog-legacy.spec.ts`, `e2e-ci--src/example.spec.ts`, `e2e-ci`, `e2e-ci--merge-reports`, `lint`, `typecheck`.

Write one sentence for each of the first three kinds of target: what do `e2e`, `e2e-ci--<file>` and `e2e-ci--merge-reports` do?

<details>
  <summary>Answer: what the inferred e2e targets do</summary>

- `e2e` runs the whole Playwright suite in one task. It first waits for the API and the app to be ready (`dependsOn` the `serve` targets).
- `e2e-ci--<file>` runs one spec file as its own task. `e2e-ci` is the group of all of them.
- `e2e-ci--merge-reports` merges the blob reports of those per-file tasks into one report.

Self-score: 1 point per correct line. Nx 24 refuses to run `e2e-ci` without Nx Cloud ("should only be run with Nx Cloud"), so in this workshop we use `e2e`.

</details>

## 3. Replace the one-shot read

`apps/gearbox-e2e/src/example.spec.ts` was generated for us. Its assertion reads the heading once:

```ts
// apps/gearbox-e2e/src/example.spec.ts
expect(await page.locator('h1').innerText()).toContain('Welcome');
```

`innerText()` returns the text at that instant. If Angular has not rendered the heading yet, the test fails. A web-first assertion (`await expect(locator)...`) retries until the text matches or 5 seconds pass. Rewrite the line with `getByRole` and `toContainText`.

<details>
  <summary>Skeleton: a web-first assertion on the heading</summary>

```ts
// apps/gearbox-e2e/src/example.spec.ts
await expect(/* locator for the level 1 heading */).toContainText('Welcome');
```

</details>

<details>
  <summary>Solution: example.spec.ts</summary>

```ts
// apps/gearbox-e2e/src/example.spec.ts
import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');

  // Expect h1 to contain a substring.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome');
});
```

</details>

Checkpoint: `grep -n "expect(await" apps/gearbox-e2e/src/example.spec.ts` → no output.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` → `4 passed`.

## 4. Break it

A test that cannot fail tells us nothing. Change `'Welcome'` to `'Goodbye'` in the spec and run only that file:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium example
```

Read the call log. The `N ×` line is the assertion retrying for 5 seconds. Then change the text back to `'Welcome'` and run the file again.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium example` with the break → `1 failed`, with `Expected substring: "Goodbye"`, `Received string:    "Welcome to Gearbox"`, `Timeout: 5000ms` and a call log line `N × locator resolved to <h1>Welcome to Gearbox</h1>`; restored → `1 passed`.

## 5. BONUS: describe a locator and keep traces of failures

> [!NOTE]
> Optional. For when you finish early.

- Add `.describe('the page heading')` to your locator and break the spec again. The failure now names the locator by its description.
- In `apps/gearbox-e2e/playwright.config.mts` change `trace: 'on-first-retry'` to `trace: 'retain-on-failure'`. Locally we run with `retries: 0`, so `on-first-retry` never records a trace here. Run the broken spec again and look for the trace file.

Change `'Goodbye'` back to `'Welcome'` after both checks: the next run clears the output folder, and a passing test keeps no trace.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium example` with the break → `1 failed`, with `Locator: the page heading`.

Checkpoint: `find dist/.playwright -name trace.zip` → `dist/.playwright/apps/gearbox-e2e/test-output/example-has-title-chromium/trace.zip`.

<!-- exercise-nav -->

---

[« 08b Kill the survivors (bonus)](08b-kill-the-survivors.md) · [Index](README.md) · [09b Projects »](09b-projects.md)
