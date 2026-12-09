<!-- exercise-nav-top -->
[« 06a Guard with DI](06a-guard-with-di.md) · [Index](README.md) · [06c `httpResource` component »](06c-httpresource-component.md)

# Exercise: `ItemsApi` HTTP

A test of an HTTP service should decide what the server answers, and notice a request that nobody answered. Here we'll test `ItemsApi` with `HttpTestingController`, which replaces the network.

## Goal

HTTP code without a network: you test the success, the failure, and the request that was never answered.

## 1. Provide the testing backend and test the success case

The service is created by `TestBed`. `provideHttpClientTesting()` swaps the real backend for a controller we can read.

> [!WARNING]
> Keep the documented order: `provideHttpClient()` first, then `provideHttpClientTesting()`. In the reverse order the real fetch backend wins and nothing is intercepted: every test fails with `Expected one matching request for criteria "Match URL: /api/items/7", found none.`, followed by `Http failure response for /api/items/7: 0 undefined`.

`ItemsApi` has no spec yet. Create the new file `libs/data-access/src/lib/items-api.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// libs/data-access/src/lib/items-api.spec.ts
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ItemsApi } from './items-api';

describe('ItemsApi', () => {
  let http: HttpTestingController;
  let api: ItemsApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [/* the two providers, in the documented order */],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ItemsApi);
  });

  afterEach(() => {
    /* fail the test when a request was not matched */
  });

  /* the tests go here */
});
```

Fill in the two providers, and call `http.verify()` in the `afterEach`.

Now the first test, the success case. Requests are lazy: nothing is sent until someone subscribes. `firstValueFrom` subscribes and gives us a promise. Then we answer the request and await the promise:

1. `const item = firstValueFrom(api.get(7));`
2. Answer the request to `/api/items/7` with the body `{ id: 7, name: 'Drill' }`: `http.expectOne(url).flush(body)`.
3. Expect `await item` to equal that body.

<details>
  <summary>Solution: the setup and the first test</summary>

```ts
// libs/data-access/src/lib/items-api.spec.ts
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ItemsApi } from './items-api';

describe('ItemsApi', () => {
  let http: HttpTestingController;
  let api: ItemsApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ItemsApi);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads one item', async () => {
    const item = firstValueFrom(api.get(7)); // subscribing sends the request

    http.expectOne('/api/items/7').flush({ id: 7, name: 'Drill' });

    expect(await item).toEqual({ id: 7, name: 'Drill' });
  });
});
```

</details>

Checkpoint: `npx nx test data-access --filter=ItemsApi` → `1 passed`.

## 2. The failure case

Write a test where the server answers with a 500 and the promise rejects with that status. Call `api.get(7)` as before and answer with `flush('boom', { status: 500, statusText: 'Server Error' })`. Expect the promise to reject with an object that has `status: 500`. `rejects` must be awaited in Vitest 5.

<details>
  <summary>Solution: the server error test</summary>

```ts
// libs/data-access/src/lib/items-api.spec.ts
it('rejects with the status when the server fails', async () => {
  const item = firstValueFrom(api.get(7));

  http
    .expectOne('/api/items/7')
    .flush('boom', { status: 500, statusText: 'Server Error' });

  await expect(item).rejects.toMatchObject({ status: 500 });
});
```

</details>

Checkpoint: `npx nx test data-access --filter=ItemsApi` → `2 passed`.

## 3. Forget a request on purpose

What happens when a test never matches its request? Write down which of the two tests you expect to fail, and why. Then, in the first test, delete the whole line with `http.expectOne(…).flush(…)`, together with the assertion after it, and run the two tests. Then restore the test.

Checkpoint: `npx nx test data-access --filter=ItemsApi` → the first test fails with `Expected no open requests, found 1: GET /api/items/7` and the second fails with `Cannot configure the test module when the test module has already been instantiated`; after the restore `2 passed`.

> [!TIP]
> Always read the first failure. The second one is a side effect of the first.

<details>
  <summary>Answer: what verify() sees</summary>

`verify()` only reports requests that nobody matched with `expectOne`, `match` or `expectNone`. If you keep `expectOne` and drop only the `.flush(…)`, the request counts as matched and `verify()` stays quiet. A test that then awaits the response simply hangs until the 5 second timeout. That is why we always flush and always await.

</details>

## 4. Break it

In `items-api.ts` change the URL of `get` from `/api/items/${id}` to `/api/item/${id}`, run the tests, then undo it.

Checkpoint: `npx nx test data-access --filter=ItemsApi`: with the break → `2 failed` (`Expected one matching request for criteria "Match URL: /api/items/7", found none. Requests received are: GET /api/item/7.`, then the same cascade as in step 3); restored → `2 passed`.

## 5. BONUS: the query string

> [!NOTE]
> Optional. For when you finish early.

`api.list({ q: 'drill' })` sends `/api/items?q=drill`. Test it: answer the request with an empty array `[]` and expect the awaited result to equal `[]`. Remember that `expectOne` with a string matches the full URL including the query parameters.

<details>
  <summary>Solution: the query string test</summary>

```ts
// libs/data-access/src/lib/items-api.spec.ts
it('sends the search term as a query parameter', async () => {
  const items = firstValueFrom(api.list({ q: 'drill' }));

  http.expectOne('/api/items?q=drill').flush([]);

  expect(await items).toEqual([]);
});
```

</details>

Checkpoint: `npx nx test data-access --filter=ItemsApi` → `3 passed`.

<!-- exercise-nav -->

---

[« 06a Guard with DI](06a-guard-with-di.md) · [Index](README.md) · [06c `httpResource` component »](06c-httpresource-component.md)
