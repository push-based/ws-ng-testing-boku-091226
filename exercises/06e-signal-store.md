<!-- exercise-nav-top -->
[« 06d Search stream marbles (bonus)](06d-search-stream-marbles.md) · [Index](README.md) · [07a Run the schematic »](07a-run-the-schematic.md)

# Exercise: Signal store

Signals and computed values can be read directly in a test. An effect runs later, so it needs a closer look. We're going to test `RentalBasket`, a service with one `signal`, two `computed` values and one `effect` that writes the basket to `localStorage`.

## Goal

Signal-based state is easy to test once you know one thing: what makes an effect different from a computed value.

## 1. Computed values

Open `libs/data-access/src/lib/rental-basket.ts`. The service has no spec yet. Create the new file `libs/data-access/src/lib/rental-basket.spec.ts` and paste this start:

```ts
// libs/data-access/src/lib/rental-basket.spec.ts
import { TestBed } from '@angular/core/testing';
import { RentalBasket, type BasketLine } from './rental-basket';

describe('RentalBasket', () => {
  const drill: BasketLine = { itemId: 1, name: 'Drill', days: 2, cents: 2000 };
  const tripod: BasketLine = { itemId: 2, name: 'Tripod', days: 1, cents: 800 };
  let basket: RentalBasket;

  beforeEach(() => {
    localStorage.clear(); // the service reads it when it is created
    basket = TestBed.inject(RentalBasket);
  });

  // your tests go here
});
```

Write the first test: add `drill` and `tripod` with `basket.add(…)`, then expect `count()` to be `2` and `totalCents()` to be `2800`. There is no fixture and nothing to wait for.

<details>
  <summary>Solution: the setup and the computed values test</summary>

```ts
// libs/data-access/src/lib/rental-basket.spec.ts
import { TestBed } from '@angular/core/testing';
import { RentalBasket, type BasketLine } from './rental-basket';

describe('RentalBasket', () => {
  const drill: BasketLine = { itemId: 1, name: 'Drill', days: 2, cents: 2000 };
  const tripod: BasketLine = { itemId: 2, name: 'Tripod', days: 1, cents: 800 };
  let basket: RentalBasket;

  beforeEach(() => {
    localStorage.clear();
    basket = TestBed.inject(RentalBasket);
  });

  it('counts the lines and sums the total', () => {
    basket.add(drill);
    basket.add(tripod);

    expect(basket.count()).toBe(2);
    expect(basket.totalCents()).toBe(2800);
  });
});
```

</details>

Checkpoint: `npx nx test data-access --filter=RentalBasket` → `1 passed`.

## 2. The same item twice

Adding an item that is already in the basket replaces its line. Write the test: add `drill`, then add `{ ...drill, days: 3, cents: 3000 }`, and expect `count()` to be `1` and `totalCents()` to be `3000`.

<details>
  <summary>Solution: the test for a replaced line</summary>

```ts
// libs/data-access/src/lib/rental-basket.spec.ts
it('replaces the line when the same item is added again', () => {
  basket.add(drill);
  basket.add({ ...drill, days: 3, cents: 3000 });

  expect(basket.count()).toBe(1);
  expect(basket.totalCents()).toBe(3000);
});
```

</details>

Checkpoint: `npx nx test data-access --filter=RentalBasket` → `2 passed`.

## 3. The effect

Write down your answer before you write the test: directly after `basket.add(drill)`, which already shows the new line, `count()` or `localStorage`?

Write a test that asserts both moments. The effect writes to the key `gearbox.basket`: after `basket.add(drill)`, `localStorage.getItem('gearbox.basket')` is still `null`; after `TestBed.tick()` it is `JSON.stringify([drill])`.

<details>
  <summary>Solution: the effect test</summary>

```ts
// libs/data-access/src/lib/rental-basket.spec.ts
it('saves the basket once the effect has run', () => {
  basket.add(drill);
  expect(localStorage.getItem('gearbox.basket')).toBeNull();

  TestBed.tick();

  expect(localStorage.getItem('gearbox.basket')).toBe(JSON.stringify([drill]));
});
```

</details>

Checkpoint: `npx nx test data-access --filter=RentalBasket` → `3 passed`.

Now comment out the line `TestBed.tick();`, run the tests, and put the line back.

Checkpoint: `npx nx test data-access --filter=RentalBasket`: without the tick → `1 failed | 2 passed` (`expected null to be '[{"itemId":1,"name":"Drill","days":2,"cents":2000}]'`); with it → `3 passed`.

<details>
  <summary>Answer: values versus scheduled work</summary>

A signal and a `computed` are values: reading them gives the current result at once. An effect is scheduled work. Angular runs pending effects when the application ticks; in a test that is `TestBed.tick()`, or `await fixture.whenStable()` when a component is involved.

</details>

## 4. Break it

In `rental-basket.ts`, in `add`, replace the line `...lines.filter((l) => l.itemId !== line.itemId),` with `...lines,`. Run the tests, then undo the change.

Checkpoint: `npx nx test data-access --filter=RentalBasket`: with the break → `1 failed | 2 passed` (`expected 2 to be 1`); restored → `3 passed`.

<!-- exercise-nav -->

---

[« 06d Search stream marbles (bonus)](06d-search-stream-marbles.md) · [Index](README.md) · [07a Run the schematic »](07a-run-the-schematic.md)
