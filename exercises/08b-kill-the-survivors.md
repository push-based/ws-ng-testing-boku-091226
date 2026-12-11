<!-- exercise-nav-top -->
[« 08a Review AI-written tests](08a-review-ai-written-tests.md) · [Index](README.md) · [09a First Playwright run »](09a-first-playwright-run.md)

# Exercise: Kill the survivors (bonus)

Mutation testing changes the code one operator at a time and runs the tests. A change that no test notices usually points at a missing test. We're going to measure the AI spec of `PricingService` with Stryker and write the tests it lacks.

## Goal

A mutation report shows which tests are missing. You'll read one and write the test a surviving mutant asks for.

> [!NOTE]
> Optional. For when you finish early.

## 1. Measure

A full run mutates every file in `libs/domain`. We only need `PricingService`, so we pass its path:

```bash
npx nx run domain:mutate --mutate=src/lib/pricing.service.ts
```

Checkpoint: `npx nx run domain:mutate --mutate=src/lib/pricing.service.ts` → `% Mutation score 79.31` with `23` killed and `6` survived. Compare it with the line coverage from 08a: 100 percent.

## 2. Read the survivors

Each `[Survived]` block shows the line and the change. Write the six down, each with the test that would notice it.

<details>
  <summary>Answer: the six survivors</summary>

| Line | Mutant | What it says about the tests |
| --- | --- | --- |
| 13 | `completedRentals >= 10` becomes `> 10` | nobody tries exactly 10 rentals |
| 14 | `completedRentals >= 5` becomes `> 5` | nobody tries exactly 5 |
| 15 | `completedRentals >= 1` becomes `> 1` | nobody tries exactly 1 |
| 29 | `days < 1` becomes `days <= 1` | nobody asks for a one-day quote |
| 29 | the error message becomes an empty string | the error test accepts any error |
| 32 | `discount / 100` becomes `discount * 100` | no exact price with a discount |

</details>

Checkpoint: six rows in your notes, each with the test you would write.

## 3. Write the tests that kill them

Put your tests in a new file next to the AI spec, so the two can be compared; the AI spec stays as it is. One test per behaviour, exact values.

> [!TIP]
> A table is the shortest way to cover the three discount boundaries: one row per rental count, from just below to just on each boundary.

Create the new file `libs/domain/src/lib/pricing.service.spec.ts` with a `describe` block whose name contains `PricingService`, for example `PricingService (boundaries)`; the checkpoint selects tests by that name. Write one test for each survivor in your notes. For the exact discounted price, quote 3 days at 1000 with 5 completed rentals.

<details>
  <summary>Skeleton: the boundary table and the other tests</summary>

```ts
// libs/domain/src/lib/pricing.service.spec.ts
import { PricingService } from './pricing.service';

describe('PricingService (boundaries)', () => {
  const service = new PricingService();

  test.for([
    [0, 0],
    /* [rentals, percent]: just below and on each boundary */
  ])('loyaltyDiscount(%i) is %i percent', ([rentals, percent]) => {
    expect(service.loyaltyDiscount(rentals)).toBe(percent);
  });

  /* a one-day quote, an exact discounted price, the error message */
});
```

</details>

<details>
  <summary>Solution: the boundary spec</summary>

```ts
// libs/domain/src/lib/pricing.service.spec.ts
import { PricingService } from './pricing.service';

describe('PricingService (boundaries)', () => {
  const service = new PricingService();

  test.for([
    [0, 0],
    [1, 5],
    [4, 5],
    [5, 10],
    [9, 10],
    [10, 15],
  ])('loyaltyDiscount(%i) is %i percent', ([rentals, percent]) => {
    expect(service.loyaltyDiscount(rentals)).toBe(percent);
  });

  it('quotes a one-day rental', () => {
    expect(service.quote({ dailyRate: 1000 }, 1).rentalCents).toBe(1000);
  });

  it('applies the discount as a percentage of the rental', () => {
    expect(service.quote({ dailyRate: 1000 }, 3, 5).rentalCents).toBe(2700);
  });

  it('says why a quote for zero days is rejected', () => {
    expect(() => service.quote({ dailyRate: 1000 }, 0)).toThrow(
      'days must be at least 1',
    );
  });
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern="PricingService"` → `22 passed` with the solution above (13 from the AI spec, 9 from yours: six rows and three tests).

## 4. Measure again

Run Stryker again, with the same command as in step 1.

Checkpoint: `npx nx run domain:mutate --mutate=src/lib/pricing.service.ts` → `% Mutation score 100.00`, `29` killed, `0` survived. At least 3 fewer survivors is the goal, 6 fewer is what this solution reaches.

## 5. Break it

Each test should fail on its mutant. Pick one: in `pricing.service.ts` change `>= 5` to `> 5`, run the tests, then undo it.

Checkpoint: `npx nx test domain --testNamePattern="PricingService"`: with the break → `2 failed` (`loyaltyDiscount(5) is 10 percent` and `applies the discount as a percentage of the rental`, the AI spec stays green); restored → `22 passed` with the solution above.

## 6. BONUS: the whole library

> [!NOTE]
> Optional. For when you finish early.

Run Stryker without `--mutate` and open `reports/mutation/domain.html`:

```bash
npx nx run domain:mutate
```

Which file would you test first, and why?

Checkpoint: `npx nx run domain:mutate` → in the table at the end, `clock.ts` scores `0.00`, and all its mutants are in the `# no cov` column.

<details>
  <summary>Answer: where to start</summary>

`clock.ts` has no tests at all, so its mutants are not survivors but `no cov`: no test even runs that code. The same holds for `money.ts` if you skipped exercise 01c. `clock.ts` only returns today's date, so there is little to gain. Start with the tested file that has the lowest score and read its `[Survived]` blocks as in step 2: these are rules a user depends on and no test checks.

</details>

<!-- exercise-nav -->

---

[« 08a Review AI-written tests](08a-review-ai-written-tests.md) · [Index](README.md) · [09a First Playwright run »](09a-first-playwright-run.md)
