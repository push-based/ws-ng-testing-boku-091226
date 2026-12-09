<!-- exercise-nav-top -->
[« 04a `RentDialog`](04a-rent-dialog.md) · [Index](README.md) · [05a Directive »](05a-directive.md)

# Exercise: CD lab

Most "my test sees stale DOM" questions have one rule behind them: when does a zoneless, OnPush component render new state? Let's predict the answer for four cases and check it with four small tests.

## Goal

Stale DOM in a test will no longer surprise you. You predict when a zoneless, OnPush component updates, and you tell a broken component from a broken test.

The lab is provided in `libs/ui/src/lib/demo/cd-lab.spec.ts`.

## 1. Predict the four cells

Two counters render the same number. `PlainCounter` keeps it in a normal class field, `SignalCounter` in a signal. Each cell changes the counter from 0 to 1, waits in one of two ways, and reads the DOM. Both components are OnPush (the Angular 22 default) and there is no zone.

Fill in a prediction for each cell in `cd-lab.spec.ts`: `'fresh'` (the DOM shows 1) or `'stale'` (it still shows 0). A cell without a prediction is skipped.

| Cell | Your prediction |
| --- | --- |
| plain field + `detectChanges()` | |
| plain field + `whenStable()` | |
| signal + `detectChanges()` | |
| signal + `whenStable()` | |

Checkpoint: four cells in the `predictions` object are filled in.

<details>
  <summary>Hint: the question to ask per cell</summary>

Ask: did anybody tell Angular that something changed? A signal read in a template does. A plain field does not.

</details>

## 2. Run the lab

Run the lab. A wrong prediction fails with `expected 'fresh' to be 'stale'` or the other way round. Correct it and run again until all four are green.

```bash
npx nx test ui --filter="CD lab"
```

Checkpoint: `npx nx test ui --filter="CD lab"` → `4 passed`.

<details>
  <summary>Answer: the four cells and why</summary>

| Cell | Result | Why |
| --- | --- | --- |
| plain field + `detectChanges()` | stale | the OnPush view is not dirty, so `detectChanges()` skips it, and nothing throws |
| plain field + `whenStable()` | stale | nothing notified the scheduler, so there is no render to wait for |
| signal + `detectChanges()` | fresh | the signal change marked the view dirty |
| signal + `whenStable()` | fresh | the signal change scheduled a render, `whenStable()` waits for it |

Self-score: one point per cell, 4 of 4 is the goal. The surprise is the first cell: it neither fails nor updates.

```ts
// libs/ui/src/lib/demo/cd-lab.spec.ts
const predictions = {
  'plain field + detectChanges': 'stale',
  'plain field + whenStable': 'stale',
  'signal + detectChanges': 'fresh',
  'signal + whenStable': 'fresh',
};
```

</details>

## 3. Fix the component, not the test

A stale DOM in a test is a bug report about the component. No wait fixes it; a signal does.

Turn the field of `PlainCounter` in `libs/ui/src/lib/demo/cd-lab.ts` into a signal (read it as `count()` in the template, change it with `update`). Then flip the two plain-field predictions to `'fresh'`.

<details>
  <summary>Skeleton: <code>PlainCounter</code> with a signal</summary>

```ts
// libs/ui/src/lib/demo/cd-lab.ts
export class PlainCounter {
  readonly count = /* a signal starting at 0 */;

  bump(): void {
    /* count goes up by one */
  }
}
```

</details>

<details>
  <summary>Solution: <code>PlainCounter</code> with a signal</summary>

```ts
// libs/ui/src/lib/demo/cd-lab.ts
@Component({
  selector: 'gb-plain-counter',
  template: `<p>{{ count() }}</p>`,
})
export class PlainCounter {
  readonly count = signal(0);

  bump(): void {
    this.count.update((n) => n + 1);
  }
}
```

</details>

Checkpoint: `npx nx test ui --filter="CD lab"` → `4 passed`, with all four predictions `'fresh'`.

## 4. Break it

Put the plain field back (`count = 0`, `this.count++`, `{{ count }}`) and run the lab, then restore the signal.

Checkpoint: `npx nx test ui --filter="CD lab"` with the break → `2 failed | 2 passed` (the two plain cells expect `'fresh'`); restored → `4 passed`.

## 5. BONUS: the loud variant

> [!NOTE]
> Optional. For when you finish early.

Put the plain field back once more and give `PlainCounter` the setting `changeDetection: ChangeDetectionStrategy.Eager` (import `ChangeDetectionStrategy` from `@angular/core`). Keep all four predictions at `'fresh'`. Predict what the `detectChanges()` cell does, then run the lab. Restore the signal afterwards.

Checkpoint: `npx nx test ui --filter="CD lab"` → `2 failed | 2 passed`.

<details>
  <summary>Answer: what the Eager component does</summary>

The cell fails with `NG0100: ExpressionChangedAfterItHasBeenCheckedError … Previous value: '0'. Current value: '1'`. An Eager component is checked on every pass, so Angular sees that the field changed without a notification. That failure is louder than a silent stale DOM, and the fix is the same: use a signal. The `plain field + whenStable` cell still fails quietly with `expected 'stale' to be 'fresh'`.

</details>

<!-- exercise-nav -->

---

[« 04a `RentDialog`](04a-rent-dialog.md) · [Index](README.md) · [05a Directive »](05a-directive.md)
