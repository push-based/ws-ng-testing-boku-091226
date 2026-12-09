<!-- exercise-nav-top -->
[« 02a Coverage thresholds](02a-coverage-thresholds.md) · [Index](README.md) · [02c Module mocking »](02c-module-mocking.md)

# Exercise: Table-driven fees

When tests differ only in their data, the data belongs in a table: one row per case, one check for all of them. Let's test the fee rules of Gearbox that way.

## Goal

Table-driven tests go into your toolbox, and one glance at a failing run tells you which case broke.

## 1. Read the table

Three rows exist in `libs/domain/src/lib/fees.spec.ts`. Each row is `[from, to, cents, options]`.

Read the first three rows. The drill costs 1000 cents a day. Which rules of `rentalFee` do the rows not cover yet? Look at `fees.ts`.

Checkpoint: `npx nx test domain --testNamePattern=rentalFee` → `3 passed`.

<details>
  <summary>Answer: which rules are missing</summary>

The weekly cap (a full week costs five days), the member discount (10 percent) and the one-day minimum (same-day rentals cost one day).

</details>

## 2. Add three rows

One row per rule. The prices are in cents for a drill at 1000 a day.

Add these three rows to the table in `libs/domain/src/lib/fees.spec.ts`. The dates are given. Work out the cents of each row from `fees.ts`.

| Rule | `from` | `to` | `cents` | `options` |
| --- | --- | --- | --- | --- |
| weekly cap (7 days) | `'2026-03-02'` | `'2026-03-09'` | ? | `{}` |
| member discount (3 days) | `'2026-03-02'` | `'2026-03-05'` | ? | `{ member: true }` |
| one-day minimum (same day) | `'2026-03-02'` | `'2026-03-02'` | ? | `{}` |

<details>
  <summary>Solution: the three rows</summary>

```ts
// libs/domain/src/lib/fees.spec.ts
['2026-03-02', '2026-03-09', 5000, {}], // 7 days cost 5
['2026-03-02', '2026-03-05', 2700, { member: true }], // 3000 minus 10 percent
['2026-03-02', '2026-03-02', 1000, {}], // minimum one day
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=rentalFee` → `6 passed`.

## 3. Write a table for `lateFee`

Now you write a table from scratch. `lateFee` charges nothing inside the grace period and a flat fee for every late day after it.

Replace the test inside `describe('lateFee')` with one `test.for` table. Each row is `[dueDate, returnedAt, cents]`. Use these four rows and work out the cents from `fees.ts`:

| `dueDate` | `returnedAt` | `cents` |
| --- | --- | --- |
| `'2026-03-10'` | `'2026-03-10'` (on time) | ? |
| `'2026-03-10'` | `'2026-03-11'` (one day later) | ? |
| `'2026-03-10'` | `'2026-03-12'` (two days later) | ? |
| `'2026-03-10'` | `'2026-03-15'` (five days later) | ? |

Give the table a title with placeholders, as the `rentalFee` table has, so that every row names itself.

<details>
  <summary>Skeleton: the <code>lateFee</code> table</summary>

```ts
// libs/domain/src/lib/fees.spec.ts
describe('lateFee', () => {
  test.for([
    ['2026-03-10', '2026-03-10', /* cents? */],
    /* three more rows */
  ] as const)('due %s, returned %s: %i cents', /* the callback: call lateFee, expect the cents */);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=lateFee` → `4 passed`.

<details>
  <summary>Hint: every row fails with <code>TypeError: b.slice is not a function</code></summary>

`test.for` passes the whole row as the first argument of the callback, and the test context as the second. Written as `(dueDate, returnedAt, cents) =>`, `dueDate` is the row and `returnedAt` is the context. Take the row apart: `([dueDate, returnedAt, cents]) =>`.

</details>

<details>
  <summary>Solution: the <code>lateFee</code> table</summary>

```ts
// libs/domain/src/lib/fees.spec.ts
describe('lateFee', () => {
  test.for([
    ['2026-03-10', '2026-03-10', 0], // on time
    ['2026-03-10', '2026-03-11', 0], // inside the grace period
    ['2026-03-10', '2026-03-12', 500], // first late day
    ['2026-03-10', '2026-03-15', 2000], // four late days
  ] as const)('due %s, returned %s: %i cents', ([dueDate, returnedAt, cents]) => {
    expect(lateFee(dueDate, returnedAt)).toBe(cents);
  });
});
```

</details>

## 4. Break it

Each row should fail on its own when its rule breaks.

In `fees.ts` change `Math.max(1, daysBetween(from, to))` to `Math.max(0, …)`, run the six `rentalFee` rows, then undo it.

Checkpoint: `npx nx test domain --testNamePattern=rentalFee` with the break → `1 failed | 5 passed`, and the failing row is `2026-03-02 to 2026-03-02 costs 1000 cents`; restored → `6 passed`.

Then set `GRACE_DAYS` to `0` in `fees.ts`, run the `lateFee` table, and set it back.

Checkpoint: `npx nx test domain --testNamePattern=lateFee` with the break → `3 failed | 1 passed`; restored → `4 passed`.

## 5. BONUS: a failing row names itself

> [!NOTE]
> Optional. For when you finish early.

Change the weekly-cap row to `4000`. Read the test name and the diff in the failure. Could a teammate find the broken rule without opening the file? Set the row back to `5000` afterwards.

Checkpoint: `npx nx test domain --testNamePattern=rentalFee` → `1 failed | 5 passed`, the failing test is `2026-03-02 to 2026-03-09 costs 4000 cents` with `expected 5000 to be 4000`.

<!-- exercise-nav -->

---

[« 02a Coverage thresholds](02a-coverage-thresholds.md) · [Index](README.md) · [02c Module mocking »](02c-module-mocking.md)
