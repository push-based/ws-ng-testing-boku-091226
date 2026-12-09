<!-- exercise-nav-top -->
[« 03c Controlling time](03c-controlling-time.md) · [Index](README.md) · [04b CD lab »](04b-cd-lab.md)

# Exercise: `RentDialog`

A component test is worth something when it checks what a user sees. One that only checks that the component exists proves nothing. Here we'll test `RentDialog` through its DOM: the name of the item, the *Rent* button and the `rent` event.

## Goal

A component gets tested the way a user meets it: through what it renders and what it emits.

## 1. Read the component

Open `libs/ui/src/lib/rent-dialog.ts`. Read its inputs, its output and its template.

Which three behaviours would you test? Write them as sentences.

Checkpoint: you have three sentences, one per test.

<details>
  <summary>Answer: three behaviours worth a test</summary>

It shows the name of the item. It disables *Rent* and explains why when the item is out on rent. It emits the rent request once on submit.

</details>

## 2. Render the component

We set the input and the output with the bindings API, then wait for the first render with `await fixture.whenStable()`.

`RentDialog` has no spec yet. Create the new file `libs/ui/src/lib/rent-dialog.spec.ts` and paste this start:

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
import { inputBinding, outputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Item } from '@gearbox/domain';
import { RentDialog, type RentRequest } from './rent-dialog';

const drill: Item = {
  id: 7, name: 'Drill', category: 'tools', description: 'Cordless drill',
  dailyRate: 1000, available: true,
};

async function render(item: Item, rent = vi.fn<(r: RentRequest) => void>()) {
  const fixture = TestBed.createComponent(RentDialog, {
    bindings: [/* an input binding for item, an output binding for rent */],
  });
  // wait, then return what the tests need
}

describe('RentDialog', () => {
  // your tests go here
});
```

Complete `render`, the helper all three tests share: add an `inputBinding` for `item` (it takes a signal) and an `outputBinding` for `rent`, wait for the first render, and return the host element (`fixture.nativeElement`) and the `rent` spy.

<details>
  <summary>Solution: the render helper</summary>

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
async function render(item: Item, rent = vi.fn<(r: RentRequest) => void>()) {
  const fixture = TestBed.createComponent(RentDialog, {
    bindings: [inputBinding('item', signal(item)), outputBinding('rent', rent)],
  });
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, rent };
}
```

</details>

Write the first test with it: render `drill` and expect the `h2` heading to contain `Rent Drill`.

<details>
  <summary>Solution: the first test</summary>

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
describe('RentDialog', () => {
  it('shows the name of the item', async () => {
    const { el } = await render(drill);

    expect(el.querySelector('h2')?.textContent).toContain('Rent Drill');
  });
});
```

</details>

> [!NOTE]
> The `ui` project runs through the Angular builder, so the filter option is `--filter`. `-t` and `--testNamePattern` do not work here.

Checkpoint: `npx nx test ui --filter=RentDialog` → `1 passed`.

## 3. Forget the wait

What happens when we forget the wait? Write down one of these three before you try it:

- the test still passes
- the test fails on its assertion
- Angular throws an error

Then remove the `await fixture.whenStable()` line from `render`, run the test, and put the line back.

Checkpoint: `npx nx test ui --filter=RentDialog` without the wait → `1 failed`; with the wait → `1 passed`.

<details>
  <summary>Answer: what happens without the wait</summary>

The test fails with `AssertionError: expected '' to contain 'Rent Drill'`. Without the wait, Angular has created the elements but has not run the bindings yet: the heading exists and is empty. `await fixture.whenStable()` waits for that first render.

</details>

## 4. The out-on-rent state and the event

Two more tests:

- The unavailable item: render `{ ...drill, available: false }`. The *Rent* button is disabled, and the element with `role=status` contains `out on rent`.
- The event: render `drill`, click the submit button, and expect exactly one call of `rent` with `{ itemId: 7, days: 1 }`.

> [!TIP]
> Click the real button (`button[type=submit]`). A real click goes through the DOM, so it also respects `disabled`.

<details>
  <summary>Skeleton: the two tests</summary>

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
it('disables Rent and explains why when the item is out on rent', async () => {
  const { el } = await render({ ...drill, available: false });

  /* the submit button is disabled */
  /* the [role=status] text mentions that the item is out on rent */
});

it('emits the rent request once on submit', async () => {
  /* render, click, assert */
});
```

</details>

<details>
  <summary>Solution: the two tests</summary>

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
it('disables Rent and explains why when the item is out on rent', async () => {
  const { el } = await render({ ...drill, available: false });

  expect(el.querySelector('button[type=submit]')).toHaveProperty('disabled', true);
  expect(el.querySelector('[role=status]')?.textContent).toContain('out on rent');
});

it('emits the rent request once on submit', async () => {
  const { el, rent } = await render(drill);

  el.querySelector<HTMLButtonElement>('button[type=submit]')?.click();

  expect(rent).toHaveBeenCalledExactlyOnceWith({ itemId: 7, days: 1 });
});
```

</details>

Checkpoint: `npx nx test ui --filter=RentDialog` → `3 passed`.

## 5. Break it

In `rent-dialog.ts` delete the whole `@if (!item().available) { … }` block, run the three tests, then restore the block.

Checkpoint: `npx nx test ui --filter=RentDialog` with the break → `1 failed | 2 passed` (`disables Rent and explains why …`); restored → `3 passed`.

## 6. BONUS: the days model

> [!NOTE]
> Optional. For when you finish early.

Type `3` into the days field with a real `input` event and check that the price text changes to `Price: €30.00`. Let `render` return the `fixture` too. Then set `value`, call `dispatchEvent(new Event('input'))` and `await fixture.whenStable()`.

Checkpoint: `npx nx test ui --filter=RentDialog` → `4 passed`.

<details>
  <summary>Solution: the days test</summary>

```ts
// libs/ui/src/lib/rent-dialog.spec.ts
/* in render: return { fixture, el: fixture.nativeElement as HTMLElement, rent }; */
it('shows the price for the days the user types', async () => {
  const { fixture, el } = await render(drill);
  const days = el.querySelector<HTMLInputElement>('#rent-days');

  days!.value = '3';
  days!.dispatchEvent(new Event('input'));
  await fixture.whenStable();

  expect(el.textContent).toContain('Price: €30.00');
});
```

</details>

<!-- exercise-nav -->

---

[« 03c Controlling time](03c-controlling-time.md) · [Index](README.md) · [04b CD lab »](04b-cd-lab.md)
