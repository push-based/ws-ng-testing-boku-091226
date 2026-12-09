<!-- exercise-nav-top -->
[« 01b First test: `isOverdue`](01b-first-test-isoverdue.md) · [Index](README.md) · [02a Coverage thresholds »](02a-coverage-thresholds.md)

# Exercise: Push it down

A test belongs on the lowest level that still catches the bug: there it is faster, and its failure names the cause. Here we'll replace a browser test that checks a price with a unit test of the function that formats it.

## Goal

Not every check needs a browser. You'll know how to decide which level a check belongs on, and how to move a test down.

## 1. Run the browser test

The suite has a browser test for a price: `apps/gearbox-e2e/src/price.spec.ts`. Open it and read it. It signs in, opens the cordless drill, sets three days and expects the text `Price: €36.00`.

Run it:

```bash
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium price
```

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium price` → `1 passed`.

Nx had to start the API and the app, and Playwright a browser, before the one assertion could run. Remember how long you waited.

## 2. Write the same check as a unit test

Only the last line of the browser test is the claim: three days of a drill at 12 euros a day show as `€36.00`. Every line before it is the way to the page. The text itself comes from one function, `formatMoney` in `libs/domain/src/lib/money.ts`. The rent dialog calls it with the amount in cents.

`formatMoney` has no spec yet. Create the new file `libs/domain/src/lib/money.spec.ts` and paste this start:

```ts
// libs/domain/src/lib/money.spec.ts
import { formatMoney } from './money';

describe('formatMoney', () => {
  // your three tests go here
});
```

Write three tests, one per row. Each one calls `formatMoney` with the cents and expects the text:

| `cents` | Expected text |
| --- | --- |
| `3600` (the case of the browser test) | `'€36.00'` |
| `1050` | `'€10.50'` |
| `123456` | `'€1,234.56'` |

<details>
  <summary>Skeleton: the first test</summary>

```ts
// libs/domain/src/lib/money.spec.ts
it('formats 3600 cents as 36 euros', () => {
  expect(formatMoney(3600)).toBe(/* the text */);
});
```

</details>

<details>
  <summary>Solution: the three tests</summary>

```ts
// libs/domain/src/lib/money.spec.ts
import { formatMoney } from './money';

describe('formatMoney', () => {
  it('formats 3600 cents as 36 euros', () => {
    expect(formatMoney(3600)).toBe('€36.00');
  });

  it('keeps the cents', () => {
    expect(formatMoney(1050)).toBe('€10.50');
  });

  it('groups thousands with a comma', () => {
    expect(formatMoney(123456)).toBe('€1,234.56');
  });
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=formatMoney` → `3 passed`, and the `Duration` line shows well under a second.

Well done. The same claim, checked three times over, in less time than the browser needed to open.

## 3. Break it

Both tests guard the same rule. Let's see what each one says when the rule breaks.

In `libs/domain/src/lib/money.ts` change `cents / 100` to `cents / 10`. Run the unit tests, then the browser test:

```bash
npx nx test domain --testNamePattern=formatMoney
npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium price
```

Checkpoint: `npx nx test domain --testNamePattern=formatMoney` with the break → `3 failed`, the first with `expected '€360.00' to be '€36.00'`.

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium price` with the break → `1 failed`, with `Locator: getByText('Price: €36.00')`, `Timeout: 5000ms` and `element(s) not found`.

The unit test names the function and shows the wrong value next to the right one. The browser test waited five seconds and can only say that a text did not appear.

Change the line back to `cents / 100` and run the unit tests again.

Checkpoint: `npx nx test domain --testNamePattern=formatMoney` restored → `3 passed`.

## 4. Delete the browser test

The unit tests now guard the formatting, faster and with a better message. The browser test has nothing left to add, so it goes:

```bash
rm apps/gearbox-e2e/src/price.spec.ts
```

Checkpoint: `npx nx e2e gearbox-e2e --output-style=stream -- --project=chromium` → `4 passed`.

What a unit test cannot show is that the page calls the function at all. That takes one test on a higher level, not one test per amount.

## 5. BONUS: two more amounts

> [!NOTE]
> Optional. For when you finish early.

Add two tests to `describe('formatMoney')`: `formatMoney(0)` returns `'€0.00'`, and a refund of `-500` cents returns `'-€5.00'`, with the minus sign before the euro sign.

Checkpoint: `npx nx test domain --testNamePattern=formatMoney` → `5 passed`.

<details>
  <summary>Solution: the two tests</summary>

```ts
// libs/domain/src/lib/money.spec.ts
it('formats zero', () => {
  expect(formatMoney(0)).toBe('€0.00');
});

it('puts the minus sign before the euro sign', () => {
  expect(formatMoney(-500)).toBe('-€5.00');
});
```

</details>

<!-- exercise-nav -->

---

[« 01b First test: `isOverdue`](01b-first-test-isoverdue.md) · [Index](README.md) · [02a Coverage thresholds »](02a-coverage-thresholds.md)
