<!-- exercise-nav-top -->
[« 07c Jest to Vitest (bonus)](07c-jest-to-vitest.md) · [Index](README.md) · [08b Kill the survivors (bonus) »](08b-kill-the-survivors.md)

# Exercise: Review AI-written tests

A test that compiles, passes and covers every line can still protect nothing. Here we'll review a spec that an AI assistant wrote for `PricingService`, with a checklist.

## Goal

Generated tests deserve a review like any other code. Yours ends with a verdict and a reason: keep, rewrite or delete.

> [!NOTE]
> The AI spec is frozen in the repo. Reading and judging it is the exercise, so leave it as it is. Writing your own tests is bonus exercise 08b.

## 1. Run it and read the coverage

Before we judge the tests, let's see what the numbers say.

Run the domain tests with coverage and look for the row of `pricing.service.ts`. The table shortens long file names from the left, so the row reads `...ing.service.ts`.

```bash
npx nx test domain --coverage
```

Checkpoint: `npx nx test domain --coverage` → all tests pass, and the row `...ing.service.ts` shows `100` in all four columns (statements, branches, functions, lines).

## 2. Review with the checklist

Everything is covered. Do you trust the spec?

Read the 13 tests in `libs/domain/src/lib/pricing.service.ai.spec.ts` against this checklist. Write for each test: keep, rewrite or delete, and the numbers of the items that apply.

| # | Check |
| --- | --- |
| 1 | weak assertions: `toBeTruthy`, `toBeDefined`, `toBeGreaterThan(0)` |
| 2 | asserting on the mock instead of the outcome |
| 3 | over-mocking your own code |
| 4 | implementation coupling: private fields, `as any`, call counts |
| 5 | the expected value is computed the same way as in production code |
| 6 | missing boundary, edge or error cases |
| 7 | a snapshot dump |
| 8 | APIs from another framework (`jest.fn`, `jasmine.createSpy`, `fakeAsync`, Jest-era aliases) |
| 9 | async mistakes: missing `await`, `done` |
| 10 | hygiene: no `verify()`, unrestored spies, real time |
| 11 | the test survives a mutant (08b measures this) |
| 12 | one test, many behaviours |

> [!TIP]
> Ask of each assertion: if I change one operator in the code, does this line fail? If you cannot name the change that makes it fail, the line is decoration.

Checkpoint: 13 rows in your notes, each with a verdict, and the checklist numbers for every test that is not a plain keep.

<details>
  <summary>Answer: one verdict per test</summary>

| # | Test | Verdict | Checklist | Why |
| --- | --- | --- | --- | --- |
| 1 | should be created | delete | 1 | proves only that the class can be constructed |
| 2 | returns 0 for a new customer | keep | | exact value on the zero case |
| 3 | a discount for a returning customer | rewrite | 1, 6 | `toBeGreaterThan(0)` accepts any discount, and the boundary at 1 is untested |
| 4 | 10 for a regular customer (6 rentals) | keep, add rows | 6 | exact value, but 5 and 9 are not checked |
| 5 | a high discount for a very loyal customer | rewrite | 1, 6 | `toBeGreaterThan(10)` accepts 11, and the boundary at 10 is untested |
| 6 | charges three days of rent | rewrite | 5 | the expected value is `dailyRate * 3`, the formula from the code. Use `4500`. |
| 7 | does not go below the minimum | rewrite | 1 | `toBeGreaterThanOrEqual(2000)` passes for 5000. Use `toBe(2000)`. |
| 8 | does not go above the maximum | rewrite | 1 | same with `toBeLessThanOrEqual(10000)`. Use `toBe(10000)`. |
| 9 | returns a quote | rewrite | 1 | `toBeDefined()` can never fail. The `rentalCents` line is fine and stays. |
| 10 | adds the deposit to the total | rewrite | 5 | the total is compared with the sum of two values read from the same result. Use the literal `5000`. |
| 11 | applies the loyalty discount | rewrite | 1 | `toBeLessThan(3000)` accepts any price below 3000. Use `2700`. |
| 12 | asks the service for the deposit once | delete | 2, 3, 4, 8 | spies on its own method and counts calls. It also uses `toBeCalledTimes`, a Jest-era alias that Vitest still accepts. |
| 13 | throws for zero days | rewrite | 6 | bare `toThrow()` accepts any error, and one day (the boundary) is never tried |

Count: 2 keep, 2 delete, 9 rewrite.

Self-score: one point for each test where your verdict matches. 10 or more of 13: well done. Fewer: read the rows you missed.

</details>

## 3. Compare with your intuition

Which of the thirteen tests would you have accepted in a code review if you had only seen a green check mark? Count them.

Checkpoint: your count is written next to your score. This is the number a green CI hides.

## 4. BONUS: generate your own

> [!NOTE]
> Optional. For when you finish early.

If your company policy allows an AI tool, ask it twice for tests of `PricingService`: once vaguely ("write tests for PricingService"), once with the source, the test conventions of your team (the slides show an example section) and "no mocks of own code". Review both with the checklist.

Checkpoint: two lists in your notes, one per prompt, each with a verdict and checklist numbers per generated test.

<!-- exercise-nav -->

---

[« 07c Jest to Vitest (bonus)](07c-jest-to-vitest.md) · [Index](README.md) · [08b Kill the survivors (bonus) »](08b-kill-the-survivors.md)
