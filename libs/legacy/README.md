# libs/legacy: "before" specs for the migration block (Day 2, exercises 07a to 07c)

Committed Jasmine specs (and one Jest spec) that were never run on Karma or Jest here. This library has a
`build` target but **no `test` target**, so `nx run-many -t test` skips it. Its `tsconfig.json` does not
reference `tsconfig.spec.json`, so nothing type-checks the specs either.

## Switch it on (start of 07a)

Add this to `targets` in `libs/legacy/project.json`, next to `build`:

```json
"test": {
  "executor": "@nx/angular:unit-test",
  "options": { "watch": false, "exclude": ["**/*.jest.spec.ts"] }
}
```

The `exclude` keeps the Jest spec (07c) out of the run until its exercise. The unit-test builder needs a
`build` target in the project, which is why this library is buildable like `libs/ui`.

Run the schematic through Nx (plain `ng g` does not work here, there is no `angular.json`):

```bash
npx nx g @schematics/angular:refactor-jasmine-vitest --project=legacy --verbose
```

It writes a report `jasmine-vitest-<timestamp>.md` into the workspace root. Delete it before committing.

## What each spec is for

| Spec                        | Trap                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `rental-notifier.spec.ts`   | `createSpyObj`, `and.returnValue`, `toHaveBeenCalledOnceWith`, `toBeTrue`/`toBeFalse`, `pending()` |
| `item-loader.spec.ts`       | the `done` trap (below)                                                                            |
| `poller.spec.ts`            | `jasmine.clock().install/tick/mockDate`                                                            |
| `legacy-badge.spec.ts`      | `fakeAsync`/`tick`/`waitForAsync` need zone.js                                                     |
| `price-client.jest.spec.ts` | Jest: relative `jest.mock`, bare-value factory (bonus 07c)                                         |

## Trainer notes: observed 2026-11-20 (Angular 22.2.8, Vitest 5.1.1, Nx 24.0.6, on a scratch branch, since discarded)

- **Before the schematic**, `nx test legacy` fails to build: `TS2349` on `done()` (`TestContext` is not callable)
  and `TS2304: Cannot find name 'jasmine'`. A type error stops the whole run.
- **Schematic result:** 5 files scanned, 3 transformed, 2 skipped (`legacy-badge.spec.ts` and the Jest spec),
  1 TODO (`pending`). `createSpyObj` became `{ send: vi.fn().mockName("Mailer.send") }`,
  `toHaveBeenCalledOnceWith` became `toHaveBeenCalledTimes(1)` plus `toHaveBeenCalledWith`,
  `jasmine.clock()` became `vi.useFakeTimers()`/`vi.advanceTimersByTime`/`vi.setSystemTime`, `pending()` became `it.skip` + TODO comment.
- **The `done` test is silently green.** The schematic turned `(done) => { load(cb) ... done() }` into
  `async () => { load(cb) ... ; }` (the `done()` call is replaced by an empty statement, nothing is awaited).
  The assertion `expect(items.length).toBe(99)` runs in a 10 ms timer after the test has finished, and
  `ItemLoader` swallows listener errors in a `try/catch`, so there is no "Unhandled Errors" output either.
  Three consecutive runs: `Tests 6 passed | 1 skipped`. The data has 3 items, so the assertion is wrong.
  This does not depend on timing, unlike a bare `setTimeout` (Gate 1 L14).
- **Proof the test can fail again:** awaiting a promise, `const items = await new Promise<string[]>((resolve) => new ItemLoader().load(resolve));`
  then asserting after it, fails with `expected 3 to be 99`.
- **`legacy-badge.spec.ts`** fails the suite with `zone-testing.js is needed for the fakeAsync() test helper`.
  That is the expected zone.js trap; the other three files pass.
- Not seeded: the "spies are no longer restored automatically" trap (no spec here depends on it).
