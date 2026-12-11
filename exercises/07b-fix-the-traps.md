<!-- exercise-nav-top -->
[« 07a Run the schematic](07a-run-the-schematic.md) · [Index](README.md) · [07c Jest to Vitest (bonus) »](07c-jest-to-vitest.md)

# Exercise: Fix the traps

A migration is finished when the suite is green and its tests mean what they meant before. Let's repair the migrated `libs/legacy` suite, so that every test can fail again.

## Goal

A green test and a test that can fail are not the same thing. You'll tell them apart and repair the ones a migration broke.

## 1. Give the `done` test something to wait for

The `done` callback is gone, so the test has to wait for the loader's callback by itself. In `libs/legacy/src/lib/item-loader.spec.ts`, rewrite the test `delivers all items to the callback`: wrap the callback in a `Promise`, `await` it, and assert after the `await`.

> [!TIP]
> Leave the expected value at `99` for now. We want to see the test fail first.

<details>
  <summary>Skeleton: the three parts of the test</summary>

```ts
// libs/legacy/src/lib/item-loader.spec.ts
it('delivers all items to the callback', async () => {
  /* 1. a Promise<string[]> that the loader's callback resolves */
  /* 2. await it */
  /* 3. assert the length (still 99) */
});
```

</details>

<details>
  <summary>Solution: the awaited callback</summary>

```ts
// libs/legacy/src/lib/item-loader.spec.ts
it('delivers all items to the callback', async () => {
  const items = await new Promise<string[]>((resolve) =>
    new ItemLoader().load(resolve),
  );

  expect(items.length).toBe(99);
});
```

</details>

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/item-loader.spec.ts` → `1 failed` with `AssertionError: expected 3 to be 99`.

Well done. The old test was wrong for as long as it existed, and only the repaired test shows it. The loader returns three items, so fix the expectation: change `99` to `3`.

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/item-loader.spec.ts` → `1 passed`.

## 2. Decide about the skipped test

`pending('retry is not implemented yet')` became `it.skip` with a TODO. A skipped test is invisible: it reports `skipped` and nobody looks again. You have three options: finish it, delete it, or keep it as a visible reminder.

Open `libs/legacy/src/lib/rental-notifier.ts` and decide. Write down your choice and one sentence why, then open the answer.

<details>
  <summary>Answer: what to do with the skipped test</summary>

`RentalNotifier` has no retry, so there is nothing to finish. Deleting the test also deletes the open requirement. Keep a reminder that every run prints: `it.todo('retries on a bounced mail')`. Vitest counts it as `todo`, not as `skipped`.

</details>

Replace the skipped test by the `it.todo` from the answer.

<details>
  <summary>Solution: the todo line</summary>

```ts
// libs/legacy/src/lib/rental-notifier.spec.ts
it.todo('retries on a bounced mail');
```

</details>

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/rental-notifier.spec.ts` → `3 passed | 1 todo`.

## 3. Convert the zone.js test by hand

The component sets its label in a 100 ms `setTimeout`. Without zone.js there is no `fakeAsync`. We fake only the timers and the date, wait for Angular's render, advance the clock, wait again.

> [!WARNING]
> Keep `zone.js` out of the test polyfills, even to make the old test run. With it, the builder switches the whole TestBed to zone change detection, and your `await fixture.whenStable()` tests stop rendering.

Rewrite `legacy-badge.spec.ts`: no `waitForAsync`, no `fakeAsync`, no `tick`. Use `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })` and restore the timers after each test.

The fake-timer slides kept `setTimeout` real so that `whenStable()` works. Here we fake it, because the badge's own timer uses it. `whenStable()` still works: Angular's scheduler renders on whichever comes first, a `setTimeout` or a `requestAnimationFrame`, and `requestAnimationFrame` stays real. If you also fake `'requestAnimationFrame'`, the test times out.

<details>
  <summary>Skeleton: the badge spec</summary>

```ts
// libs/legacy/src/lib/legacy-badge.spec.ts
describe('LegacyBadge', () => {
  beforeEach(() => {
    /* fake setTimeout, clearTimeout and Date only */
  });

  afterEach(() => {
    /* real timers back */
  });

  it('shows ready after the timer', async () => {
    const fixture = TestBed.createComponent(LegacyBadge);
    /* wait, check "loading", advance 100 ms, wait, check "ready" */
  });
});
```

</details>

<details>
  <summary>Solution: the badge spec</summary>

```ts
// libs/legacy/src/lib/legacy-badge.spec.ts
import { TestBed } from '@angular/core/testing';
import { LegacyBadge } from './legacy-badge';

describe('LegacyBadge', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows ready after the timer', async () => {
    const fixture = TestBed.createComponent(LegacyBadge);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('loading');

    await vi.advanceTimersByTimeAsync(100);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('ready');
  });
});
```

</details>

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts` → `1 passed`.

## 4. Run everything

Format the library and run the whole project:

```bash
npx prettier --write libs/legacy
npx nx test legacy
```

Checkpoint: `npx nx test legacy` → `Test Files  4 passed` and `Tests  7 passed | 1 todo`.

## 5. Break it: the badge timer

Step 1 already showed that the `done` test can fail. The hand-converted badge test needs the same proof. In `legacy-badge.ts` change the timer from `100` to `150` ms. Write down first: does the test notice, yes or no? Run the spec, then restore `100`.

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts`: with the break → `1 failed` (`expected 'loading' to contain 'ready'`); restored → `1 passed`.

## 6. BONUS: a lint rule for the playbook

> [!NOTE]
> Optional. For when you finish early.

Write the one-line `grep` that a CI job could run to fail when a spec in `libs/` still contains `done)`, `fakeAsync` or `pending(`. Where would you put it?

<details>
  <summary>Answer: the grep and its place</summary>

```bash
! grep -rnE 'done\)|fakeAsync|pending\(' libs --include='*.spec.ts'
```

`grep` exits with 0 when it finds a line; the `!` turns that into a failure, and no match into success. Put it in the CI workflow as a step before the tests, or as an npm script such as `lint:specs` that CI runs. On the state of 07a it prints four lines, from `rental-notifier.spec.ts` and `legacy-badge.spec.ts`.

</details>

Checkpoint: `grep -rnE 'done\)|fakeAsync|pending\(' libs --include='*.spec.ts'` → prints nothing.

<!-- exercise-nav -->

---

[« 07a Run the schematic](07a-run-the-schematic.md) · [Index](README.md) · [07c Jest to Vitest (bonus) »](07c-jest-to-vitest.md)
