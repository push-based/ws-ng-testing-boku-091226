<!-- exercise-nav-top -->
[« 07b Fix the traps](07b-fix-the-traps.md) · [Index](README.md) · [08a Review AI-written tests »](08a-review-ai-written-tests.md)

# Exercise: Jest to Vitest (bonus)

A dependency that comes in through a parameter needs no module mock. We're going to convert one Jest spec by hand: `jest.*` becomes `vi.*`, and its relative module mocks, which the Angular builder does not allow, are replaced by a parameter.

## Goal

From Jest to Vitest by hand, and from a module mock to a dependency that is passed in.

> [!NOTE]
> Optional. For when you finish early.

## 1. Rename and replace the names

The `legacy` test target skips `*.jest.spec.ts` files. Renaming the file to `price-client.spec.ts` brings it into the run:

```bash
git mv libs/legacy/src/lib/price-client.jest.spec.ts libs/legacy/src/lib/price-client.spec.ts
```

In the renamed file, replace `jest.mock` by `vi.mock` and `jest.fn` by `vi.fn`, and replace the cast `(fetchPrice as jest.Mock)` by `vi.mocked(fetchPrice)`.

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/price-client.spec.ts` → `1 failed` with `The "vi.mock" and related methods are not supported for relative imports with the Angular unit-test system`.

## 2. Move the dependencies to a parameter

The error says what the builder expects: dependencies get replaced through DI. `priceFor` is a plain function, so its DI is a parameter. In `libs/legacy/src/lib/price-client.ts`, give it a second parameter `deps` with the base URL and the fetch function, defaulting to the real ones.

<details>
  <summary>Skeleton: the deps parameter</summary>

```ts
// libs/legacy/src/lib/price-client.ts
export interface PriceDeps {
  baseUrl: string;
  fetchPrice: (url: string) => Promise<number>;
}

const defaults: PriceDeps = { /* the real ones */ };

export async function priceFor(itemId: number, deps: PriceDeps = defaults): Promise<string> {
  /* use deps */
}
```

</details>

<details>
  <summary>Solution: priceFor with deps</summary>

```ts
// libs/legacy/src/lib/price-client.ts
import baseUrl from './api-url';
import { fetchPrice } from './http-client';

export interface PriceDeps {
  baseUrl: string;
  fetchPrice: (url: string) => Promise<number>;
}

const defaults: PriceDeps = { baseUrl, fetchPrice };

export async function priceFor(
  itemId: number,
  deps: PriceDeps = defaults,
): Promise<string> {
  const cents = await deps.fetchPrice(`${deps.baseUrl}/items/${itemId}/price`);
  return `${(cents / 100).toFixed(2)} EUR`;
}
```

</details>

Checkpoint: `npx nx build legacy` → `Successfully ran target build` (the library still compiles, the only caller is the spec).

## 3. Rewrite the spec without mocks

In `price-client.spec.ts`, delete both mock lines and the import of `fetchPrice`. Build the dependencies in the test instead and pass them as the second argument: `{ baseUrl: 'https://test.local', fetchPrice }`, where `fetchPrice` is a `vi.fn()` that resolves to `1250`. The two assertions stay as they are.

<details>
  <summary>Solution: the spec without mocks</summary>

```ts
// libs/legacy/src/lib/price-client.spec.ts
import { priceFor } from './price-client';

describe('priceFor', () => {
  it('formats the price in euros', async () => {
    const fetchPrice = vi.fn().mockResolvedValue(1250);
    const deps = { baseUrl: 'https://test.local', fetchPrice };

    await expect(priceFor(7, deps)).resolves.toBe('12.50 EUR');
    expect(fetchPrice).toHaveBeenCalledWith('https://test.local/items/7/price');
  });
});
```

</details>

Remove the `exclude` option from the `legacy` test target in `project.json`: no Jest spec is left.

Checkpoint: `npx nx test legacy` → `Test Files  5 passed` and `Tests  8 passed | 1 todo`.

## 4. Break it

In `price-client.ts` change `toFixed(2)` to `toFixed(1)`, run the spec, then undo it.

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/price-client.spec.ts`: with the break → `1 failed`; restored → `1 passed`.

<!-- exercise-nav -->

---

[« 07b Fix the traps](07b-fix-the-traps.md) · [Index](README.md) · [08a Review AI-written tests »](08a-review-ai-written-tests.md)
