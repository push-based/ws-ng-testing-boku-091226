<!-- exercise-nav-top -->
[« 01a Smoke](01a-smoke.md) · [Index](README.md) · [01c Push it down »](01c-push-it-down.md)

# Exercise: First test: `isOverdue`

Bugs like to sit on boundaries: the first day, the last item, the exact limit. We're going to write the first test of the workshop and catch such a bug in `isOverdue`.

## Goal

Boundaries are where the bugs hide. From now on you test them on purpose, and you prove a bug with a test before you fix it.

## 1. Decide the three cases

A rental is overdue "once its due day is over". Happy-path tests pass with the bug, so we need the case on the boundary.

Open `libs/domain/src/lib/overdue.ts` and read `isOverdue(rental, now)`. It answers one question: is this rental overdue at the moment `now`?

Take a rental that is due on `2026-03-10`. Do not run anything yet. Write down, on paper or in a note, what `isOverdue` **should** return for each of these three days:

| `now` | Should `isOverdue` return `true` or `false`? |
| --- | --- |
| the day before: `2026-03-09` | ? |
| the due day: `2026-03-10` | ? |
| the day after: `2026-03-11` | ? |

Checkpoint: your note has `true` or `false` for each of the three days.

<details>
  <summary>Answer: which day is overdue</summary>

Only the day after. On the due day the member can still return the item, so `isOverdue` must be `false`.

</details>

## 2. Write the three tests

`isOverdue` has no test yet, so the spec file does not exist. Create the new file `libs/domain/src/lib/overdue.spec.ts`, next to the code, and paste this start:

```ts
// libs/domain/src/lib/overdue.spec.ts
import { isOverdue } from './overdue';

describe('isOverdue', () => {
  const rental = { dueDate: '2026-03-10', returnedAt: null };

  // your three tests go here
});
```

Now write three tests inside `describe`, one per row of your note. Each test calls `isOverdue(rental, now)` once and expects the value you wrote down. Use these values for `now`:

| Test | `now` |
| --- | --- |
| the day before | `new Date('2026-03-09T12:00:00Z')` |
| the due day | `new Date('2026-03-10T12:00:00Z')` |
| the day after | `new Date('2026-03-11T12:00:00Z')` |

One behaviour per test, named as a sentence, for example `it('is not overdue before the due day', …)`.

<details>
  <summary>Skeleton: the first test</summary>

```ts
// libs/domain/src/lib/overdue.spec.ts
it('is not overdue before the due day', () => {
  expect(isOverdue(rental, new Date('2026-03-09T12:00:00Z'))).toBe(/* your prediction */);
});
```

</details>

<details>
  <summary>Solution: the three tests</summary>

```ts
// libs/domain/src/lib/overdue.spec.ts
import { isOverdue } from './overdue';

describe('isOverdue', () => {
  const rental = { dueDate: '2026-03-10', returnedAt: null };

  it('is not overdue before the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-09T12:00:00Z'))).toBe(false);
  });

  it('is not overdue on the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-10T12:00:00Z'))).toBe(false);
  });

  it('is overdue the day after the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-11T12:00:00Z'))).toBe(true);
  });
});
```

</details>

Run the three tests.

> [!NOTE]
> Nx reserves `-t`, so `npx nx test domain -t isOverdue` runs everything. Use `--testNamePattern` for the `domain` project.

Checkpoint: `npx nx test domain --testNamePattern=isOverdue` → `1 failed | 2 passed`; the failing test is `is not overdue on the due day`.

Great, you found the bug. Read the failure: `expected true to be false`.

## 3. Fix the bug

Two tests passed before the fix and they must still pass after it. The comparison in `isOverdue` includes the due day.

Change the comparison so that the due day is not overdue.

<details>
  <summary>Solution: the fixed comparison</summary>

```diff
// libs/domain/src/lib/overdue.ts
-  return isoDay(now) >= rental.dueDate;
+  return isoDay(now) > rental.dueDate;
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=isOverdue` → `3 passed`, then `npx nx test domain` → no failed tests.

## 4. Break it

A test is only useful if it fails on broken code. Let's prove it.

Put the `>=` back, run the three tests, then restore the fix.

Checkpoint: `npx nx test domain --testNamePattern=isOverdue` with the break → `1 failed | 2 passed`; restored → `3 passed`.

## 5. BONUS: returned rentals

> [!NOTE]
> Optional. For when you finish early.

A rental that was returned is never overdue, even long after its due day. Add a fourth test inside `describe('isOverdue')` that proves it. Use this rental and this value for `now`, three weeks after the due day:

```ts
const returned = { dueDate: '2026-03-10', returnedAt: '2026-03-12T09:00:00Z' };
const now = new Date('2026-04-01T12:00:00Z');
```

Checkpoint: `npx nx test domain --testNamePattern=isOverdue` → `4 passed`.

<details>
  <summary>Solution: the returned-rental test</summary>

```ts
// libs/domain/src/lib/overdue.spec.ts
it('is never overdue once the item is returned', () => {
  const returned = { dueDate: '2026-03-10', returnedAt: '2026-03-12T09:00:00Z' };
  const now = new Date('2026-04-01T12:00:00Z');

  expect(isOverdue(returned, now)).toBe(false);
});
```

</details>

<!-- exercise-nav -->

---

[« 01a Smoke](01a-smoke.md) · [Index](README.md) · [01c Push it down »](01c-push-it-down.md)
