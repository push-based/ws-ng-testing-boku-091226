<!-- exercise-nav-top -->
[« 06b `ItemsApi` HTTP](06b-items-api-http.md) · [Index](README.md) · [06d Search stream marbles (bonus) »](06d-search-stream-marbles.md)

# Exercise: `httpResource` component

A page that loads data has three states: loading, error and success. A test for each one makes sure a user never meets a blank page. In this exercise we'll test `ItemDetailPage`, which loads its item with `httpResource`.

## Goal

Loading, error, success: every state of a page that loads data gets its test.

## 1. Set up the page and test loading

The page needs the router (it contains links) and the HTTP testing backend. An `httpResource` sends its request when Angular's scheduler runs, and in a test we trigger that with `TestBed.tick()`.

> [!WARNING]
> Answer the request before you `await fixture.whenStable()`. `whenStable()` waits for the pending resource, so with an unanswered request it never returns and the test ends with a timeout.

The page has no spec yet. Create the new file `apps/gearbox/src/app/pages/item-detail.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox/src/app/pages/item-detail.spec.ts
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ItemDetailPage } from './item-detail';

const drill = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

describe('ItemDetail httpResource', () => {
  let http: HttpTestingController;

  function render() {
    TestBed.configureTestingModule({
      providers: [/* router, then the two HTTP providers */],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ItemDetailPage);
    /* set the input, tick */
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    http.verify();
  });

  it('shows loading until the item arrives', () => {
    /* render, take the request, assert the status text, answer the request */
  });
});
```

Complete `render`: provide `provideRouter([])`, `provideHttpClient()` and `provideHttpClientTesting()`, set the input with `fixture.componentRef.setInput('id', '7')` (route inputs are strings), and call `TestBed.tick()`.

Then write the first test: before the answer, the element with `role=status` contains `Loading`. Take hold of the request first, with `const request = http.expectOne('/api/items/7')`, and answer it with `request.flush(drill)` as the last line. A failing assertion then cannot leave the request unmatched and break the next test through `verify()`.

<details>
  <summary>Solution: the render helper and the loading test</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.spec.ts
function render() {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  http = TestBed.inject(HttpTestingController);
  const fixture = TestBed.createComponent(ItemDetailPage);
  fixture.componentRef.setInput('id', '7');
  TestBed.tick(); // the resource sends its request now
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

it('shows loading until the item arrives', () => {
  const { el } = render();
  const request = http.expectOne('/api/items/7');

  expect(el.querySelector('[role=status]')?.textContent).toContain('Loading');
  request.flush(drill);
});
```

</details>

Checkpoint: `npx nx test gearbox --filter=httpResource` → `1 passed`.

## 2. Error and success

Act, wait, assert: answer the request, then `await fixture.whenStable()`, then read the DOM. For the error use `flush('boom', { status: 500, statusText: 'Server Error' })` and look for `role=alert` with `Could not load this item.`. For the success look for an `h1` with `Drill`.

<details>
  <summary>Skeleton: the error and success tests</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.spec.ts
it('shows an error banner when the request fails', async () => {
  const { fixture, el } = render();

  /* answer with a 500 */
  await fixture.whenStable();

  expect(/* the alert */).toContain('Could not load this item.');
});

it('shows the item name on success', async () => {
  /* the same shape, with drill as the body */
});
```

</details>

<details>
  <summary>Solution: the error and success tests</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.spec.ts
it('shows an error banner when the request fails', async () => {
  const { fixture, el } = render();

  http
    .expectOne('/api/items/7')
    .flush('boom', { status: 500, statusText: 'Server Error' });
  await fixture.whenStable();

  expect(el.querySelector('[role=alert]')?.textContent).toContain(
    'Could not load this item.',
  );
});

it('shows the item name on success', async () => {
  const { fixture, el } = render();

  http.expectOne('/api/items/7').flush(drill);
  await fixture.whenStable();

  expect(el.querySelector('h1')?.textContent).toBe('Drill');
});
```

</details>

Checkpoint: `npx nx test gearbox --filter=httpResource` → `3 passed`.

> [!NOTE]
> The success test may print `ERROR ReferenceError: IntersectionObserver is not defined` on stderr. It comes from the `@defer (on viewport)` block, and the test still passes. The bonus step deals with that block.

## 3. Break it

In `item-detail.ts` delete the last `@else { <gb-loading /> }` branch of the template, run the three tests, then restore it.

Checkpoint: `npx nx test gearbox --filter=httpResource`: with the break → `1 failed | 2 passed` (`shows loading until the item arrives`); restored → `3 passed`.

## 4. BONUS: the reviews request

> [!NOTE]
> Optional. For when you finish early.

The reviews sit inside a `@defer (on viewport)` block, and a test has no viewport, so they never load on their own. Add a fourth test: after the success, take the block with `const [reviews] = await fixture.getDeferBlocks()`, render it with `await reviews.render(DeferBlockState.Complete)` (`DeferBlockState` comes from `@angular/core/testing`), answer `/api/items/7/reviews` with `[{ id: 1, author: 'Ada', rating: 5, text: 'Solid.' }]`, wait, and look for `Ada rated it 5 of 5`. Bonus exercise 05b explains the defer states in detail.

<details>
  <summary>Solution: the reviews test</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.spec.ts
it('loads the reviews once the defer block is complete', async () => {
  const { fixture, el } = render();
  http.expectOne('/api/items/7').flush(drill);
  await fixture.whenStable();

  const [reviews] = await fixture.getDeferBlocks();
  await reviews.render(DeferBlockState.Complete);
  http
    .expectOne('/api/items/7/reviews')
    .flush([{ id: 1, author: 'Ada', rating: 5, text: 'Solid.' }]);
  await fixture.whenStable();

  expect(el.textContent).toContain('Ada rated it 5 of 5');
});
```

</details>

Checkpoint: `npx nx test gearbox --filter=httpResource` → `4 passed`.

<!-- exercise-nav -->

---

[« 06b `ItemsApi` HTTP](06b-items-api-http.md) · [Index](README.md) · [06d Search stream marbles (bonus) »](06d-search-stream-marbles.md)
