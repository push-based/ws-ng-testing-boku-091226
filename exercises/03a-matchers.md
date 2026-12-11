<!-- exercise-nav-top -->
[« 02c Module mocking](02c-module-mocking.md) · [Index](README.md) · [03b Stub and spy »](03b-stub-and-spy.md)

# Exercise: Matchers that can fail

A test is only worth something if a wrong result makes it fail. We'll take three weak or wrong assertions on `PricingService` and rewrite each one until it fails for the right reason.

## Goal

Every assertion in the spec can fail, and you have seen each one fail on a real break.

## 1. Run the weak spec

Copy the provided spec into the domain library and run it.

```bash
cp exercises/assets/03a-matchers.spec.ts libs/domain/src/lib/matchers.spec.ts
npx nx test domain --testNamePattern=matchers
```

Read the two failures. Neither one is a bug in `PricingService`: both are bugs in the test.

Checkpoint: `npx nx test domain --testNamePattern=matchers` → `2 failed | 1 passed`, with `serializes to the same string` and `Error: days must be at least 1` in the output.

## 2. Compare the structure, not the identity

`quote()` returns a new object, and `toBe` compares identity with `Object.is`: two objects are never the same object, however equal they look. Vitest prints the fix in its hint.

Rewrite the assertion in `quotes three days of the drill` so it compares the fields.

<details>
  <summary>Solution: toEqual on the quote</summary>

```ts
// libs/domain/src/lib/matchers.spec.ts
it('quotes three days of the drill', () => {
  expect(service.quote(drill, 3)).toEqual({
    rentalCents: 3000,
    depositCents: 3000,
    totalCents: 6000,
  });
});
```

`toBe` stays right for numbers, strings and booleans.

</details>

Checkpoint: `npx nx test domain --testNamePattern=matchers` → `1 failed | 2 passed`.

## 3. Hand the call to `expect`

`service.quote(drill, 0)` throws before `expect` is even called, so the test fails with the error it wanted to assert. Pass `expect` a function that makes the call, and name the error you expect with a regular expression on its message.

> [!TIP]
> `toThrow('text')` matches a substring of the message, and the empty string is part of every message: `toThrow('')` passes for any error at all. Pass an error class or a regular expression.

<details>
  <summary>Solution: toThrow with a function and a regular expression</summary>

```ts
// libs/domain/src/lib/matchers.spec.ts
it('refuses a rental of zero days', () => {
  expect(() => service.quote(drill, 0)).toThrow(/at least 1/);
});
```

</details>

Now prove it can fail. In `libs/domain/src/lib/pricing.service.ts`, change the message `'days must be at least 1'` to `'invalid days'`, run the spec, then undo the change.

Checkpoint: `npx nx test domain --testNamePattern=matchers` → `3 passed`; with the changed message → `1 failed | 2 passed` with `but got 'invalid days'`; restored → `3 passed`.

## 4. Find the test that cannot fail

The spec is green. That doesn't tell us much yet: let's break the discount and see which test notices.

In `libs/domain/src/lib/pricing.service.ts`, change `completedRentals >= 5` to `completedRentals >= 6`. A customer with 5 rentals now gets 5 percent off instead of 10. Run the spec and keep the break in place.

Checkpoint: `npx nx test domain --testNamePattern=matchers` with the break → `3 passed`. `toBeTruthy` accepts any quote, also the wrong one.

Rewrite the assertion in `gives a customer with 5 rentals 10 percent off the rent`. This test is about the rent only, so assert that one field and leave the deposit to the test of step 2. Three days of 1000 cents with 10 percent off cost 2700.

<details>
  <summary>Solution: toMatchObject on the rent</summary>

```ts
// libs/domain/src/lib/matchers.spec.ts
it('gives a customer with 5 rentals 10 percent off the rent', () => {
  expect(service.quote(drill, 3, 5)).toMatchObject({ rentalCents: 2700 });
});
```

`toMatchObject` checks "at least these fields": the deposit and the total can be anything.

</details>

Run it with the break still in place, then undo the break.

Checkpoint: `npx nx test domain --testNamePattern=matchers` with the break → `1 failed | 2 passed` with `expected { rentalCents: 2850, …(2) } to match object { rentalCents: 2700 }`; restored → `3 passed`.

## 5. Clean up

Exercise 08 measures `PricingService` against the specs the repo provides, so your spec leaves again before it changes those numbers.

```bash
rm libs/domain/src/lib/matchers.spec.ts
```

Checkpoint: `npx nx test domain` → no failed tests.

<!-- exercise-nav -->

---

[« 02c Module mocking](02c-module-mocking.md) · [Index](README.md) · [03b Stub and spy »](03b-stub-and-spy.md)
