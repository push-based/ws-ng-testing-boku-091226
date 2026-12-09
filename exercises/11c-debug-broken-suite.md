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

> [!NOTE]
> The totals in the checkpoints include the two setup tests from 11b (`sign in as admin`, `sign in as member`). Without 11b, every `passed` number is lower by 2.

## 1. Run it and read the first red

Run the two specs and read the output top to bottom before you open any file.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box rentals-list --timeout=5000` → `2 failed` and `2 passed` (the two setup tests).

## 2. Spec 1: `search-box.spec.ts`

The error says it waited for `getByRole('textbox', { name: 'Search gear' })` and timed out. The page is up and the label is right. Find out why the locator matches nothing, with the cheapest rung of the ladder that answers it. Write down the root cause in one sentence, then fix the spec.

<details>
  <summary>Hint: where Playwright keeps the page it saw</summary>

For every failed test Playwright saves the page as it saw it at the moment of failure. Open `dist/.playwright/apps/gearbox-e2e/test-output/search-box-typing-in-the-search-box-narrows-the-catalog-chromium/error-context.md` and read the "Page snapshot" section: one line per element, with its role and its name.

</details>

<details>
  <summary>Answer: root cause and fix for spec 1</summary>

The snapshot shows `searchbox "Search gear"`. The input is `type="search"`, and its role is `searchbox`, not `textbox`. The spec asked for a role the element does not have. Fix: `getByRole('searchbox', { name: 'Search gear' })`, or `getByLabel('Search gear')`, which does not care about the role.

Fastest rung: the error message plus the page snapshot file. No trace was needed.

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box --timeout=5000` → `3 passed`.

## 3. Spec 2: `rentals-list.spec.ts`

The error says `getByRole('listitem').filter({ hasText: 'Action cam' })` was expected to be visible and the element was not found. The page loaded, and other rows are there. Is the page wrong, or the spec? Climb the ladder until a rung shows what the API sent.

If you need the trace:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium rentals-list --timeout=5000 --trace on
npx playwright show-trace dist/.playwright/apps/gearbox-e2e/test-output/rentals-list-a-member-sees-their-four-rentals-chromium/trace.zip
```

Write down the root cause in one sentence, then fix the spec so it tells the truth about the data.

<details>
  <summary>Hint: where to look in the trace</summary>

Click the failed assertion, open the _Network_ tab and select `GET /api/rentals`. Count the rentals in the response and read every field of "Action cam".

</details>

<details>
  <summary>Answer: root cause and fix for spec 2</summary>

The API returns four rentals for the member, and "Action cam" has a `returnedAt` date: it was already returned. The page lists open rentals only, so the row was never rendered. The spec's data was wrong, not the page. Fix: expect "Action cam" to be hidden (`toBeHidden()`), keep the three open rentals visible, and rename the test to "open rentals".

Fastest rung: the trace, because the message only says "not found". The network panel is where the data is.

</details>

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium search-box rentals-list --timeout=5000` → `4 passed`.

## 4. Score yourself

For each failure, which rung of the debugging ladder found the cause fastest: the error output, the page snapshot file, the HTML report, or the trace? UI mode has a _Pick locator_ button: you hover an element and it shows a locator for it. For which of the two failures would it have helped, and why not for the other?

<details>
  <summary>Answer: the rungs and Pick locator</summary>

- Spec 1: the error output plus the page snapshot file.
- Spec 2: the trace, in its network panel.
- _Pick locator_ helps with spec 1: hovering the search box shows `getByRole('searchbox', { name: 'Search gear' })`, so you see the role at once. It cannot help with spec 2: the "Action cam" row is not on the page, so there is nothing to hover.

Self-score: 1 point per correct line.

</details>

Checkpoint: your notes name one rung for each failure and answer the _Pick locator_ question; the answer below gives you 3 of 3 points.

## 5. BONUS: the race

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

Checkpoint: `npm run e2e:jitter -- catalog-count --repeat-each=50 --timeout=5000` → `52 passed`.

<!-- exercise-nav -->

---

[« 11b Auth state per role](11b-auth-state-per-role.md) · [Index](README.md) · [12a Flake hunt »](12a-flake-hunt.md)
