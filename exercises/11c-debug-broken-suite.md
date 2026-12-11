<!-- exercise-nav-top -->
[« 11b Auth state per role](11b-auth-state-per-role.md) · [Index](README.md) · [12a Flake hunt »](12a-flake-hunt.md)

# Exercise: Debug a broken suite

Find out why a test fails before you touch it, with the cheapest tool that shows the root cause. In this exercise we'll get a suite with two red specs and climb the debugging ladder only as far as each failure needs: two failures, two different rungs.

## Goal

A red end-to-end test has a root cause. You'll find it with the cheapest tool that shows it.

The broken specs come from a patch. Apply it:

```bash
git apply trainer/broken-e2e.patch
```

The patch adds three new specs to `apps/gearbox-e2e/src/`: `search-box.spec.ts`, `rentals-list.spec.ts` and `catalog-count.spec.ts`. It changes none of your files.

> [!TIP]
> Add `--timeout=5000` to every run in this exercise. Without it a missing element waits for the 30 second test timeout before it reports anything.

## 1. Run it and read the first red

Run the two specs and read the output from top to bottom before you open any file.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box rentals-list --timeout=5000` → `2 failed`.

## 2. Spec 1: `search-box.spec.ts`

The error says it waited for `getByRole('textbox', { name: 'Search gear' })` and timed out. The page is up and the label is right, so why does the locator match nothing? The error output cannot tell you, but the next rung can. For every failed test Playwright saves the page as it saw it at the moment of failure. Open `dist/.playwright/apps/gearbox-e2e/test-output/search-box-typing-in-the-search-box-narrows-the-catalog-chromium/error-context.md`, find the search field in the "Page snapshot" section and read its role. Then fix the spec.

<details>
  <summary>Answer: root cause and fix for spec 1</summary>

The snapshot shows `searchbox "Search gear"`. The input is `type="search"`, and its role is `searchbox`, not `textbox`. The spec asked for a role the element does not have. Fix: `getByRole('searchbox', { name: 'Search gear' })`, or `getByLabel('Search gear')`, which does not care about the role.

Fastest rung: the error message plus the page snapshot file. No trace was needed.

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box --timeout=5000` → `1 passed`.

## 3. Spec 2: `rentals-list.spec.ts`

The error says `getByRole('listitem').filter({ hasText: 'Action cam' })` was expected to be visible and the element was not found. The page loaded, and other rows are there. Is the page wrong, or the spec? The page snapshot shows what was rendered, but not what the API sent. The trace does. Record one and open it:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rentals-list --timeout=5000 --trace on
npx playwright show-trace dist/.playwright/apps/gearbox-e2e/test-output/rentals-list-a-member-sees-their-four-rentals-chromium/trace.zip
```

In the trace, click the failed assertion, open the _Network_ tab and select `GET /api/rentals`. Count the rentals in the response and read every field of "Action cam". Then fix the spec so it tells the truth about the data.

<details>
  <summary>Answer: root cause and fix for spec 2</summary>

The API returns four rentals for the member, and "Action cam" has a `returnedAt` date: it was already returned. The page lists open rentals only, so the row was never rendered. The spec's data was wrong, not the page. Fix: expect "Action cam" to be hidden (`toBeHidden()`), keep the three open rentals visible, and rename the test to "open rentals".

Fastest rung: the trace, because the message only says "not found". The network panel is where the data is.

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box rentals-list --timeout=5000` → `2 passed`.

Two failures, two rungs. For the wrong role, the error output and the page snapshot file were enough. For the wrong data, only the trace showed the cause, in its network panel. Start with the cheapest rung and climb only when it does not answer the question.

> [!TIP]
> UI mode has a _Pick locator_ button: you hover an element and it shows a locator for it. It would have found the `searchbox` role at once. It cannot help with a row that is not on the page.

## 4. BONUS: the race

> [!NOTE]
> Optional. For when you finish early.

The patch added a third spec, `catalog-count.spec.ts`. It passes on a quick look. Run it many times, then run it against the jittery API:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium catalog-count --repeat-each=50 --timeout=5000
npm run e2e:jitter -- catalog-count --repeat-each=50 --timeout=5000
```

The failures are random, and how many you see depends on chance and on your machine. Expect a few of the 50 repeats to fail with the first command and clearly more with the second, often a third or more. Find the line that reads the page once, and replace it with a retrying assertion.

<details>
  <summary>Solution: catalog-count.spec.ts</summary>

```ts
// apps/gearbox-e2e/src/catalog-count.spec.ts
// simplified: only the changed line
/* instead of: expect(await page.getByRole('listitem').count()).toBeGreaterThan(30); */
await expect(page.getByRole('listitem')).toHaveCount(40);
```

</details>

Checkpoint: `npm run e2e:jitter -- catalog-count --repeat-each=50 --timeout=5000` → `50 passed`.

<!-- exercise-nav -->

---

[« 11b Auth state per role](11b-auth-state-per-role.md) · [Index](README.md) · [12a Flake hunt »](12a-flake-hunt.md)
