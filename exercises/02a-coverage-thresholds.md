<!-- exercise-nav-top -->
[« 01c Push it down](01c-push-it-down.md) · [Index](README.md) · [02b Table-driven fees »](02b-table-driven-fees.md)

# Exercise: Coverage thresholds

Coverage that nobody enforces is a number on a screen, and a number on lines can hide an untested branch. We're going to turn the coverage of `fees.ts` into a gate and close the gap it finds.

## Goal

Coverage becomes a tool instead of a number: you read it by branch and let it fail the run.

## 1. Read the baseline

The provided `fees.spec.ts` tests `rentalFee` and one case of `lateFee`. Let's see what coverage says about it before we set any rule.

Run the tests with coverage and look at the row of `fees.ts`.

```bash
npx nx test domain --coverage
```

The run passes. In the table, find the row of `fees.ts`:

```text
File     | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
 fees.ts |     100 |       60 |     100 |     100 | 21-27
```

- `% Lines` is `100`: every line ran.
- `% Branch` is `60`: a line like `late > 0 ? … : 0` counts as run when one of its two outcomes ran. The other outcome has no test.
- `Uncovered Line #s` tells you where to look.
- Files that no test loaded are missing from the table, because `coverage.include` is not set.

Checkpoint: `npx nx test domain --coverage` → the run is green, and the row `fees.ts` shows `100` in `% Lines` but `60` in `% Branch`, with `21-27` as uncovered lines.

## 2. Set a gate for `fees.ts`

A threshold fails the run when coverage drops below it, so nobody has to look at the table. We set `include` so that untested files are counted too. That is also why the threshold is for one file: most other files have no tests yet, so a threshold for the whole project would fail at once.

Edit `libs/domain/vitest.config.mts`. Inside `test.coverage`, add two keys:

- `include`: an array of globs. Use `'src/lib/**/*.ts'`.
- `thresholds`: an object. Its key is a file glob, its value names the metric and the minimum. `'src/lib/fees.ts'` must reach 80 for `branches`.

<details>
  <summary>Skeleton: the two coverage keys</summary>

```ts
// libs/domain/vitest.config.mts
/* inside test.coverage */
include: [/* which files count? */],
thresholds: { /* a glob key with a branches value */ },
```

</details>

<details>
  <summary>Solution: the coverage block</summary>

```ts
// libs/domain/vitest.config.mts
coverage: {
  reportsDirectory: '../../coverage/libs/domain',
  provider: 'v8' as const,
  include: ['src/lib/**/*.ts'],
  thresholds: { 'src/lib/fees.ts': { branches: 80 } },
},
```

</details>

Run the tests with coverage again.

Checkpoint: `npx nx test domain --coverage` → the run fails with the line `ERROR: Coverage for branches (60%) does not meet "src/lib/fees.ts" threshold (80%)`.

Great, the gate works. Don't worry about the red run, we fix it next.

## 3. Close the gap with one test

The report told you where to look: lines `21-27` of `fees.ts`. Two branches there are never taken. One of them is in `lateFee`.

Read `lateFee` and find the side of its condition that no test reaches. Then add one test for it inside `describe('lateFee')` in `libs/domain/src/lib/fees.spec.ts`: call `lateFee('2026-03-10', '2026-03-11')`, a return one day after the due day, and expect the fee you work out from `fees.ts`.

<details>
  <summary>Skeleton: the new test</summary>

```ts
// libs/domain/src/lib/fees.spec.ts
/* inside describe('lateFee') */
it('charges nothing inside the grace period', () => {
  expect(lateFee('2026-03-10', /* one day later */)).toBe(/* ? */);
});
```

</details>

<details>
  <summary>Solution: the grace-period test</summary>

```ts
// libs/domain/src/lib/fees.spec.ts
it('charges nothing inside the grace period', () => {
  expect(lateFee('2026-03-10', '2026-03-11')).toBe(0);
});
```

</details>

Checkpoint: `npx nx test domain --coverage` → the run is green again and `fees.ts` shows `80` in `% Branch`.

## 4. Break it

The new test must fail when the grace period disappears.

In `libs/domain/src/lib/fees.ts` set `GRACE_DAYS` to `0`, run the `lateFee` tests, then set it back to `1`.

Checkpoint: `npx nx test domain --testNamePattern=lateFee` with the break → `2 failed` (the new test with `expected 500 to be +0`, and the first `lateFee` test); restored → `2 passed`.

## 5. BONUS: see the red branch

> [!NOTE]
> Optional. For when you finish early.

The table still names line `21`. Open `coverage/libs/domain/index.html` in a browser, click `fees.ts` and find the part of line 21 that is marked as not covered. Which test would cover it?

Checkpoint: you found the marked branch on line 21 and named a test that would take it.

<details>
  <summary>Answer: the open branch on line 21</summary>

The report marks the member side of `options.member ? … : base` with "branch not covered". No test rents as a member yet. The member row you add in exercise 02b covers it.

</details>

<!-- exercise-nav -->

---

[« 01c Push it down](01c-push-it-down.md) · [Index](README.md) · [02b Table-driven fees »](02b-table-driven-fees.md)
