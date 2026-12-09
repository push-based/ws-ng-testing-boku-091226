<!-- exercise-nav-top -->
[« 06c `httpResource` component](06c-httpresource-component.md) · [Index](README.md) · [06e Signal store »](06e-signal-store.md)

# Exercise: Search stream marbles (bonus)

Marble tests run RxJS in virtual time, so "the slow request answers after the fast one" becomes a picture instead of a race. This time we'll test that a slow response for "dri" does not overwrite the response for "drill".

## Goal

Marble tests become something you read and write, and timing in streams stops being a race.

> [!NOTE]
> Optional. For when you finish early.

## 1. Read the stream

Open `libs/data-access/src/lib/search-stream.ts`. `searchItems(queries$, api)` takes a stream of queries and an object with a `list` method. It uses `distinctUntilChanged` and `switchMap`.

Query `dri` is sent at frame 0 and its answer takes 6 frames. Query `drill` is sent at frame 2 and its answer takes 1 frame. Write down, before you open the answer: which results come out, and at which frame? Draw it as a marble, one character per frame, `-` for a frame in which nothing happens and `r` for a result.

<details>
  <summary>Answer: the output marble</summary>

One result: the one for `drill`, at frame 3. `switchMap` unsubscribed from the `dri` request at frame 2, so its answer at frame 6 never arrives. The marble is `---r`.

</details>

Checkpoint: you wrote down the output marble before looking.

## 2. Write the marble test

`TestScheduler.run` gives us `hot`, `cold` and `expectObservable`. A hot stream is the queries (they happen whether or not anybody listens), cold streams are the answers.

This spec does not exist yet. Create the new file `libs/data-access/src/lib/search-stream.marbles.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// libs/data-access/src/lib/search-stream.marbles.spec.ts
import type { Item } from '@gearbox/domain';
import { TestScheduler } from 'rxjs/testing';
import type { ItemQuery } from './models';
import { searchItems } from './search-stream';

const item = (id: number, name: string): Item => ({
  id,
  name,
  category: 'tools',
  description: '',
  dailyRate: 1000,
  available: true,
});
const dri = [item(1, 'Drift boat'), item(2, 'Drill')];
const drill = [item(2, 'Drill')];

describe('searchItems (marbles)', () => {
  let scheduler: TestScheduler;

  beforeEach(() => {
    /* a new TestScheduler that compares with toEqual */
  });

  it('discards the slow response of an older query', () => {
    scheduler.run(({ hot, cold, expectObservable }) => {
      const queries$ = hot<ItemQuery>('a-b', { a: { q: 'dri' }, b: { q: 'drill' } });
      const api = {
        list: (query: ItemQuery) =>
          query.q === 'dri' ? /* a cold answer after 6 frames */ : /* a cold answer after 1 frame */,
      };
      expectObservable(searchItems(queries$, api)).toBe(/* the marble */, /* the values */);
    });
  });
});
```

Fill in the three gaps:

1. `beforeEach`: a new `TestScheduler` per test, so that every test starts with its own virtual clock. Its argument is a callback that compares with `expect(actual).toEqual(expected)`.
2. The two answers: `cold` streams that emit one value `r` and complete, the list `dri` after 6 frames and the list `drill` after 1 frame.
3. The expectation: your marble from step 1. The stream emits objects of the shape `{ items, error: null }`.

<details>
  <summary>Solution: the scheduler and the marble test</summary>

```ts
// libs/data-access/src/lib/search-stream.marbles.spec.ts
describe('searchItems (marbles)', () => {
  let scheduler: TestScheduler;

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) =>
      expect(actual).toEqual(expected),
    );
  });

  it('discards the slow response of an older query', () => {
    scheduler.run(({ hot, cold, expectObservable }) => {
      const queries$ = hot<ItemQuery>('a-b', {
        a: { q: 'dri' },
        b: { q: 'drill' },
      });
      const api = {
        list: (query: ItemQuery) =>
          query.q === 'dri'
            ? cold('------r|', { r: dri })
            : cold('-r|', { r: drill }),
      };

      expectObservable(searchItems(queries$, api)).toBe('---r', {
        r: { items: drill, error: null },
      });
    });
  });
});
```

</details>

Checkpoint: `npx nx test data-access --filter=marbles` → `1 passed`.

## 3. Break it

In `search-stream.ts` replace `switchMap` by `mergeMap` (also in the import), run the test, then undo it.

Checkpoint: `npx nx test data-access --filter=marbles`: with the break → `1 failed`, and the diff shows one extra notification with `"frame": 6` (the stale answer); restored → `1 passed`.

<!-- exercise-nav -->

---

[« 06c `httpResource` component](06c-httpresource-component.md) · [Index](README.md) · [06e Signal store »](06e-signal-store.md)
