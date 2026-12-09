<!-- exercise-nav-top -->
[« 05b `@defer` states (bonus)](05b-defer-states.md) · [Index](README.md) · [06a Guard with DI »](06a-guard-with-di.md)

# Exercise: Debounced search

For a bug, write the test first: a test you have seen fail can catch the bug. Let's fix the catalog search, which sends a request for every keystroke: write the test, watch it fail, add the debounce, watch it pass.

## Goal

Debounced behaviour, tested with fake timers. And you'll know why a test has to fail once before you trust it.

`CatalogSearch` has no debounce yet.

> [!NOTE]
> A debounce does not stop a slow response for an older query from arriving late. Bonus exercise 06d tests the stream that handles that.

## 1. Read the component

Open `libs/ui/src/lib/catalog-search.ts`. Every `input` event emits `termChange` at once. We want: emit once, after the user stopped typing for 300 ms.

What would the test do, step by step? Write it in five short lines. Choose the waits so that the test fails when the debounce is shorter or longer than 300 ms.

<details>
  <summary>Answer: the test in five lines</summary>

1. Type `d`, wait 100 ms, type `dr`, wait 100 ms, type `dri`.
2. Wait 299 ms.
3. Check that nothing was emitted yet.
4. Wait 1 ms more.
5. Check that `termChange` emitted exactly once, with `dri`.

Checking at 299 ms and at 300 ms after the last keystroke pins the debounce to 300 ms.

</details>

Checkpoint: your five lines are written down.

## 2. Write the test with fake timers

Time is the input here, so we control it with fake timers.

> [!WARNING]
> Start the fake timers after the first render. With `vi.useFakeTimers()` before `createComponent`, `await fixture.whenStable()` never returns and the test ends with `Test timed out in 5000ms`.

`CatalogSearch` has no spec yet. Create the new file `libs/ui/src/lib/catalog-search.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// libs/ui/src/lib/catalog-search.spec.ts
import { outputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogSearch } from './catalog-search';

describe('CatalogSearch', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function setup() {
    const emitted = vi.fn<(term: string) => void>();
    const fixture = TestBed.createComponent(CatalogSearch, {
      bindings: [/* connect emitted to termChange */],
    });
    await fixture.whenStable(); // first render, with real timers
    vi.useFakeTimers();
    /* find the input, return emitted and a type(value) helper */
  }

  it('emits once, with the last value, when the user stops typing', async () => {
    /* your five lines */
  });
});
```

Complete `setup`: connect `emitted` to the output with `outputBinding('termChange', emitted)`, as in 04a. Find the `input` element and return `emitted` together with a `type(value)` helper that sets `input.value` and dispatches `new Event('input')`.

Then turn your five lines from step 1 into the test. Type `d`, `dr` and `dri`, 100 ms apart, and move the clock with `await vi.advanceTimersByTimeAsync(ms)`.

<details>
  <summary>Solution: the debounce spec</summary>

```ts
// libs/ui/src/lib/catalog-search.spec.ts
import { outputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogSearch } from './catalog-search';

describe('CatalogSearch', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function setup() {
    const emitted = vi.fn<(term: string) => void>();
    const fixture = TestBed.createComponent(CatalogSearch, {
      bindings: [outputBinding('termChange', emitted)],
    });
    await fixture.whenStable(); // first render, with real timers
    vi.useFakeTimers();

    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const type = (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    return { emitted, type };
  }

  it('emits once, with the last value, when the user stops typing', async () => {
    const { emitted, type } = await setup();

    type('d');
    await vi.advanceTimersByTimeAsync(100);
    type('dr');
    await vi.advanceTimersByTimeAsync(100);
    type('dri');
    await vi.advanceTimersByTimeAsync(299);
    expect(emitted).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(emitted).toHaveBeenCalledExactlyOnceWith('dri');
  });
});
```

</details>

Checkpoint: `npx nx test ui --filter=CatalogSearch` → `1 failed` with `expected "vi.fn()" to not be called at all, but actually been called 3 times`.

Well done, that is the bug as a failing test. It is red for the right reason.

## 3. Add the debounce

Push every keystroke into a `Subject` and build the output from that subject, delayed by `debounceTime(300)`.

Change `CatalogSearch` so that `termChange` is an output made from the debounced stream. `outputFromObservable` is in `@angular/core/rxjs-interop`.

<details>
  <summary>Skeleton: the debounced output</summary>

```ts
// libs/ui/src/lib/catalog-search.ts
// simplified: the class body only
private readonly typed = new Subject<string>();
readonly termChange = outputFromObservable(/* typed, debounced by 300 ms */);

protected onInput(event: Event): void {
  /* push the value into typed */
}
```

</details>

<details>
  <summary>Solution: the debounced output</summary>

```ts
// libs/ui/src/lib/catalog-search.ts
// simplified: the @Component decorator with the template stays as it is
import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounceTime } from 'rxjs';

export class CatalogSearch {
  private readonly typed = new Subject<string>();
  readonly termChange = outputFromObservable(this.typed.pipe(debounceTime(300)));

  protected onInput(event: Event): void {
    this.typed.next((event.target as HTMLInputElement).value);
  }
}
```

</details>

Checkpoint: `npx nx test ui --filter=CatalogSearch` → `1 passed`.

## 4. Break it

Change `debounceTime(300)` to `debounceTime(200)`. Write down first: which of your two assertions fails, and how often was `emitted` called? Run the test, then change it back.

Checkpoint: `npx nx test ui --filter=CatalogSearch`: with the break → `1 failed`; restored → `1 passed`.

<details>
  <summary>Answer: which assertion fails</summary>

The first one, the check that nothing was emitted yet. 299 ms after the last keystroke a 200 ms debounce has already emitted `dri` once: `expected "vi.fn()" to not be called at all, but actually been called 1 times`.

</details>

> [!NOTE]
> A test that checks only at 100 ms and at 300 ms after the last keystroke stays green for any debounce from 101 to 400 ms. The 299 ms and 1 ms waits are what make this one fail.

<!-- exercise-nav -->

---

[« 05b `@defer` states (bonus)](05b-defer-states.md) · [Index](README.md) · [06a Guard with DI »](06a-guard-with-di.md)
