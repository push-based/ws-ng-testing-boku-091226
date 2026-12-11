<!-- exercise-nav-top -->
[« 02b Table-driven fees](02b-table-driven-fees.md) · [Index](README.md) · [03a Matchers that can fail »](03a-matchers.md)

# Exercise: Module mocking

A test that depends on today's date passes today and fails next month. In this exercise we'll test `formatDueLabel`, which reads the date from the module `./clock`, and replace that module with `vi.mock`. This works in a plain Vitest project like `libs/domain`.

## Goal

No more tests that depend on the outside world: you replace a module and decide what it returns.

> [!NOTE]
> `vi.mock` of a relative path works here because `libs/domain` runs on plain Vitest. In the Angular projects (`ui`, `data-access`, `gearbox`, `legacy`) the builder rejects it on purpose, and you replace dependencies through dependency injection. The bonus exercise 07c shows that error.

## 1. See the problem

`formatDueLabel('2026-03-10')` says "Due today" only on that one day. Let's write the test without a mock and see what happens.

`formatDueLabel` has no spec yet. Create the new file `libs/domain/src/lib/due-label.spec.ts`, import `formatDueLabel` from `./due-label`, and write one test inside `describe('formatDueLabel')`: `formatDueLabel('2026-03-10')` returns `'Due today'`. Run it.

<details>
  <summary>Solution: the test without a mock</summary>

```ts
// libs/domain/src/lib/due-label.spec.ts
import { formatDueLabel } from './due-label';

describe('formatDueLabel', () => {
  it('says "Due today" on the due day', () => {
    expect(formatDueLabel('2026-03-10')).toBe('Due today');
  });
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=formatDueLabel` → `1 failed`, the message reads `Expected: "Due today"` and `Received: "Overdue by …"` (on any day after 2026-03-10).

## 2. Mock the clock

`vi.mock` is moved to the top of the file before the imports run, so `due-label.ts` sees the mock. A variable used inside the factory must come from `vi.hoisted`.

At the top of the spec, replace `./clock` with a `today` function you control: a `vi.fn()` created with `vi.hoisted`, handed to `vi.mock('./clock', …)`. Make it return `'2026-03-10'` in a `beforeEach`.

<details>
  <summary>Skeleton: the mock and the hook</summary>

```ts
// libs/domain/src/lib/due-label.spec.ts
/* 1. create a vi.fn() called `today` with vi.hoisted */
/* 2. replace './clock' with vi.mock and a factory that returns { today } */

import { formatDueLabel } from './due-label';

describe('formatDueLabel', () => {
  beforeEach(() => {
    /* make today() return '2026-03-10' */
  });

  /* the test from step 1 */
});
```

</details>

<details>
  <summary>Solution: the mock and the hook</summary>

```ts
// libs/domain/src/lib/due-label.spec.ts
const { today } = vi.hoisted(() => ({ today: vi.fn() }));
vi.mock('./clock', () => ({ today }));

import { formatDueLabel } from './due-label';

describe('formatDueLabel', () => {
  beforeEach(() => {
    today.mockReturnValue('2026-03-10');
  });

  it('says "Due today" on the due day', () => {
    expect(formatDueLabel('2026-03-10')).toBe('Due today');
  });
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=formatDueLabel` → `1 passed`.

## 3. Add the other two labels

Today is `2026-03-10` in every test now. Add one test per label:

| `dueDate` | Expected label |
| --- | --- |
| `'2026-03-11'` (one day after today) | `'Due tomorrow'` |
| `'2026-03-07'` (three days before today) | `'Overdue by 3 days'` |

<details>
  <summary>Solution: the three tests</summary>

```ts
// libs/domain/src/lib/due-label.spec.ts
it('says "Due today" on the due day', () => {
  expect(formatDueLabel('2026-03-10')).toBe('Due today');
});

it('says "Due tomorrow" one day before', () => {
  expect(formatDueLabel('2026-03-11')).toBe('Due tomorrow');
});

it('counts the days after the due day', () => {
  expect(formatDueLabel('2026-03-07')).toBe('Overdue by 3 days');
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=formatDueLabel` → `3 passed`.

## 4. Break the rule on purpose

What does Vitest 5 do when the `vi.mock` line (not `vi.hoisted`) moves inside the `describe` block? Write down one of these three before you try it:

- the three tests still pass
- the tests run and fail
- the run stops before any test runs

Then move the line, run the tests, and move it back.

Checkpoint: `npx nx test domain --testNamePattern=formatDueLabel` with `vi.mock` inside `describe` → the run fails and no test runs; with it back at the top → `3 passed`.

<details>
  <summary>Answer: what Vitest does</summary>

The run fails before any test runs, with `1 call in "src/lib/due-label.spec.ts" was defined outside of the module's top level scope`. Vitest hoists `vi.mock` above the imports, so a call inside a block would hide when it really runs. Vitest 5 makes such a call an error.

</details>

## 5. Break it

In `due-label.ts` change `${-days}` to `${days}` in the overdue text, run the three tests, then undo it.

Checkpoint: `npx nx test domain --testNamePattern=formatDueLabel` with the break → `1 failed | 2 passed`, with `Expected: "Overdue by 3 days"` and `Received: "Overdue by -3 days"`; restored → `3 passed`.

<!-- exercise-nav -->

---

[« 02b Table-driven fees](02b-table-driven-fees.md) · [Index](README.md) · [03a Matchers that can fail »](03a-matchers.md)
