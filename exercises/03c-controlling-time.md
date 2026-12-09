<!-- exercise-nav-top -->
[« 03b Stub and spy](03b-stub-and-spy.md) · [Index](README.md) · [04a `RentDialog` »](04a-rent-dialog.md)

# Exercise: Controlling time

Fake timers make a one-second interval cost nothing, but a fake clock that is not switched off makes later tests fail in strange ways. This time we'll test `ReminderScheduler`, which runs on `setInterval`, without waiting.

## Goal

Time stops being a reason for slow tests. You test time-based code without waiting, and you can track down a test that leaks state into the next one.

The spec `reminder-scheduler.spec.ts` is provided and contains a leak.

## 1. Find the leak with a shuffled run

The two provided tests pass in file order. A leak only shows when the order changes, so we ask Vitest to shuffle the tests of the file.

Run the scheduler spec twice: once normally, once with the tests shuffled using seed 3.

```bash
npx nx test domain --testNamePattern=ReminderScheduler
npx nx test domain --testNamePattern=ReminderScheduler --sequence.shuffle.tests --sequence.seed=3
```

Checkpoint: the plain run → `2 passed`; the shuffled run → `1 failed | 1 passed` with `expected "vi.fn()" to not be called at all, but actually been called 2 times`.

## 2. Find the guilty test

The failure message names one test. That does not make it the test with the bug.

Read `libs/domain/src/lib/reminder-scheduler.spec.ts`. Which test fails, which test is guilty, and why does seed 3 expose it while the file order does not?

Checkpoint: you have the failing test, the guilty test and the reason written down.

<details>
  <summary>Answer: the failing test, the guilty test and the order</summary>

`stays quiet when nothing is due today` fails, but it is innocent. The guilty test is `notifies once per interval about rentals due today`. Two things are never cleaned up: the notifying test never stops its scheduler, and `beforeAll` never switches the fake timers back to real ones. So its interval keeps ticking in the same fake clock.

In file order the quiet test runs first, before that interval exists. Seed 3 runs the notifying test first. When the quiet test then moves the clock by 2000 ms, the leftover interval fires twice: `called 2 times`. Not 5, because Vitest 5 clears the call history of `notify` before every test.

</details>

## 3. Fix both

Every test should start with a fresh fake clock, set to `2026-03-10T09:00:00Z` as in the provided `beforeAll`, and end with the scheduler stopped and real timers back. Use `beforeEach` and `afterEach`, and share the scheduler through a variable the hook can stop. Add a helper `start(rentals)` that builds and starts it; the step 4 tests use it.

<details>
  <summary>Skeleton: the hooks</summary>

```ts
// libs/domain/src/lib/reminder-scheduler.spec.ts
let scheduler: ReminderScheduler | undefined;

function start(rentals: Rental[]): void {
  /* build, keep and start the scheduler */
}

beforeEach(() => {
  /* fake timers on, system time fixed to 2026-03-10T09:00:00Z */
});

afterEach(() => {
  /* stop the scheduler, real timers back */
});
```

</details>

<details>
  <summary>Solution: the hooks and a start helper</summary>

```ts
// libs/domain/src/lib/reminder-scheduler.spec.ts
const notify = vi.fn();
let scheduler: ReminderScheduler | undefined;

function start(rentals: Rental[]): void {
  scheduler = new ReminderScheduler(1000, () => rentals, notify);
  scheduler.start();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-03-10T09:00:00Z'));
});

afterEach(() => {
  scheduler?.stop();
  vi.useRealTimers();
});
```

Both existing tests then call `start([...])` instead of building a scheduler themselves, and lose their own `stop()` call.

</details>

Run the plain and the shuffled variant again, and try seeds 1 to 8.

Checkpoint: `npx nx test domain --testNamePattern=ReminderScheduler --sequence.shuffle.tests --sequence.seed=3` → `2 passed`.

## 4. Test with the clock

The scheduler notifies about rentals that are due today. `vi.setSystemTime` moves "today". Today is `2026-03-10` in every test.

Write a small helper first, `rental(overrides)`, that builds a `Rental` with the fields of `dueToday` and lets each test change some of them. Then add these three tests:

| Test | Rentals | Clock | Expect |
| --- | --- | --- | --- |
| a returned rental is ignored | `rental({ returnedAt: '2026-03-10T08:00:00Z' })` | advance 1000 ms | `notify` was not called |
| rentals due on another day are ignored | `rental({ id: 2, dueDate: '2026-03-09' })` and `rental({ id: 3, dueDate: '2026-03-11' })` | advance 1000 ms | `notify` was not called |
| the scheduler stops notifying once the due day is over | `rental()` | advance 1000 ms, set the system time to `2026-03-11T00:30:00Z`, advance 1000 ms | `notify` was called once |

<details>
  <summary>Skeleton: the helper and the first test</summary>

```ts
// libs/domain/src/lib/reminder-scheduler.spec.ts
const rental = (overrides: Partial<Rental> = {}): Rental => ({
  /* the fields of dueToday, then the overrides */
});

it('ignores a rental that was already returned', () => {
  start([rental({ returnedAt: '2026-03-10T08:00:00Z' })]);
  vi.advanceTimersByTime(1000);
  expect(notify).not.toHaveBeenCalled();
});

// two more: other due days (yesterday and tomorrow), and the day rolling over
```

</details>

<details>
  <summary>Solution: the helper and the three tests</summary>

```ts
// libs/domain/src/lib/reminder-scheduler.spec.ts
const rental = (overrides: Partial<Rental> = {}): Rental => ({
  id: 1, itemId: 1, itemName: 'Tripod', user: 'member',
  from: '2026-03-08', dueDate: '2026-03-10', returnedAt: null,
  ...overrides,
});

it('ignores a rental that was already returned', () => {
  start([rental({ returnedAt: '2026-03-10T08:00:00Z' })]);
  vi.advanceTimersByTime(1000);
  expect(notify).not.toHaveBeenCalled();
});

it('ignores rentals due on another day', () => {
  start([rental({ id: 2, dueDate: '2026-03-09' }), rental({ id: 3, dueDate: '2026-03-11' })]);
  vi.advanceTimersByTime(1000);
  expect(notify).not.toHaveBeenCalled();
});

it('stops notifying once the due day is over', () => {
  start([rental()]);
  vi.advanceTimersByTime(1000);
  vi.setSystemTime(new Date('2026-03-11T00:30:00Z'));
  vi.advanceTimersByTime(1000);
  expect(notify).toHaveBeenCalledTimes(1);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=ReminderScheduler` → `5 passed`, and the `Duration` line reads well under one second (about 100 ms).

## 5. Break it

In `reminder-scheduler.ts` change `r.dueDate === today` to `r.dueDate <= today`, run the five tests, then undo it.

Checkpoint: `npx nx test domain --testNamePattern=ReminderScheduler` with the break → `2 failed | 3 passed` (`ignores rentals due on another day` and `stops notifying once the due day is over`); restored → `5 passed`.

## 6. BONUS: the shuffle as a habit

> [!NOTE]
> Optional. For when you finish early.

Run the whole domain project once with the files and the tests shuffled. Does any other spec depend on its neighbours?

```bash
npx nx test domain --sequence.shuffle.files --sequence.shuffle.tests
```

Checkpoint: `npx nx test domain --sequence.shuffle.files --sequence.shuffle.tests` → no failed tests, and the output names the seed it used (`Running tests with seed "…"`).

<!-- exercise-nav -->

---

[« 03b Stub and spy](03b-stub-and-spy.md) · [Index](README.md) · [04a `RentDialog` »](04a-rent-dialog.md)
