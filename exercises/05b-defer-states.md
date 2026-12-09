<!-- exercise-nav-top -->
[« 05a Directive](05a-directive.md) · [Index](README.md) · [05c Debounced search »](05c-debounced-search.md)

# Exercise: `@defer` states (bonus)

A `@defer` block loads on a trigger such as the viewport, and a test never produces that trigger. This time we'll ask Angular to let us drive the states by hand, and walk the reviews of `ItemDetailPage` through them.

## Goal

Deferred content can be tested in every state it goes through, and you'll know how.

> [!NOTE]
> Optional. For when you finish early. This exercise uses the HTTP testing tools of the next deck (`provideHttpClientTesting`, `HttpTestingController`, `httpResource`): do it after 06c.

## 1. Switch the defer behaviour to manual and see the placeholder

By default a test renders a `@defer` block as soon as it can. `DeferBlockBehavior.Manual` keeps it in its first state until we call `render`. The reviews sit inside the item view, which only appears once the item has loaded: `httpResource` sends its request on `TestBed.tick()`, we answer it, wait, and then ask the fixture for its defer blocks.

This spec does not exist yet. Create the new file `apps/gearbox/src/app/pages/item-detail.defer.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// apps/gearbox/src/app/pages/item-detail.defer.spec.ts
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Item } from '@gearbox/domain';
import { ItemDetailPage } from './item-detail';

const drill: Item = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

describe('ItemDetailPage reviews (@defer)', () => {
  async function render() {
    TestBed.configureTestingModule({
      /* the manual defer behaviour; the router and the two HTTP providers */
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ItemDetailPage);
    /* set the input id to '7', tick, answer /api/items/7 with drill, wait */
    const [reviews] = await fixture.getDeferBlocks();
    return { fixture, http, reviews, el: fixture.nativeElement as HTMLElement };
  }

  it('walks through placeholder, loading and complete', async () => {
    /* render, then assert the placeholder text */
  });
});
```

Complete `render`:

1. Configure the testing module with `deferBlockBehavior: DeferBlockBehavior.Manual` and three providers: `provideRouter([])`, `provideHttpClient()`, then `provideHttpClientTesting()`.
2. Set the input: `fixture.componentRef.setInput('id', '7')`.
3. Call `TestBed.tick()`, answer the request to `/api/items/7` with `drill`, and `await fixture.whenStable()`.

Then write the first assertion of the test: after `render()`, the page text contains the placeholder `Reviews load when you scroll here.`

<details>
  <summary>Solution: the render helper and the placeholder test</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.defer.spec.ts
describe('ItemDetailPage reviews (@defer)', () => {
  async function render() {
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ItemDetailPage);
    fixture.componentRef.setInput('id', '7');
    TestBed.tick();
    http.expectOne('/api/items/7').flush(drill);
    await fixture.whenStable();
    const [reviews] = await fixture.getDeferBlocks();
    return { fixture, http, reviews, el: fixture.nativeElement as HTMLElement };
  }

  it('walks through placeholder, loading and complete', async () => {
    const { el } = await render();

    expect(el.textContent).toContain('Reviews load when you scroll here.');
  });
});
```

</details>

Checkpoint: `npx nx test gearbox --filter=ItemDetailPage` → `1 passed`.

## 2. Walk through the other states

Render `Loading` and look for `role=status`. Then render `Complete`, answer the request to `/api/items/7/reviews` with `[{ id: 1, author: 'Ada', rating: 5, text: 'Solid.' }]`, wait, and look for `Ada rated it 5 of 5`.

This test replaces the one from step 1: keep one test with this name.

<details>
  <summary>Solution: the test through all three states</summary>

```ts
// apps/gearbox/src/app/pages/item-detail.defer.spec.ts
it('walks through placeholder, loading and complete', async () => {
  const { fixture, http, reviews, el } = await render();
  expect(el.textContent).toContain('Reviews load when you scroll here.');

  await reviews.render(DeferBlockState.Loading);
  expect(el.querySelector('[role=status]')?.textContent).toContain('Loading');

  await reviews.render(DeferBlockState.Complete);
  http
    .expectOne('/api/items/7/reviews')
    .flush([{ id: 1, author: 'Ada', rating: 5, text: 'Solid.' }]);
  await fixture.whenStable();
  expect(el.textContent).toContain('Ada rated it 5 of 5');
});
```

</details>

Checkpoint: `npx nx test gearbox --filter=ItemDetailPage` → `1 passed`.

## 3. Try the error state

The template has no `@error` block. The deck claims that rendering the error state then throws. Check it: add a scratch test that calls `reviews.render(DeferBlockState.Error)`, run the tests, and delete the scratch test again.

Checkpoint: `npx nx test gearbox --filter=ItemDetailPage` with the scratch test → `1 failed | 1 passed`, and the call throws ``Tried to render this defer block in the `Error` state, but there was no @error block defined in a template.``.

## 4. Break it

Delete the `@loading { <gb-loading /> }` part of the defer block in `item-detail.ts`, run the test, then restore it.

Checkpoint: `npx nx test gearbox --filter=ItemDetailPage`: with the break → `1 failed`; restored → `1 passed`.

<!-- exercise-nav -->

---

[« 05a Directive](05a-directive.md) · [Index](README.md) · [05c Debounced search »](05c-debounced-search.md)
