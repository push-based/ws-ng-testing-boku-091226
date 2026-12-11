<!-- exercise-nav-top -->
[« 06e Signal store](06e-signal-store.md) · [Index](README.md) · [07b Fix the traps »](07b-fix-the-traps.md)

# Exercise: Run the schematic

A migration tool converts syntax, not meaning, so every result needs a human look. In this exercise we'll migrate the Jasmine specs in `libs/legacy` with Angular's refactor schematic and look at what it left behind.

## Goal

An automated migration does part of the job. You'll know which part, and what is left for you to check.

> [!NOTE]
> This exercise ends with a red `nx test legacy` on purpose. Exercise 07b repairs it.

## 1. Switch on the tests

`libs/legacy` has a `build` target but no `test` target, and nobody has ever run its specs on Karma or Jest here. Add a `test` target that uses the Angular unit-test executor. It excludes the Jest spec, which belongs to the bonus exercise 07c.

Add this next to `build` in `targets` of `libs/legacy/project.json`:

```jsonc
// libs/legacy/project.json
"test": {
  "executor": "@nx/angular:unit-test",
  "options": { "watch": false, "exclude": ["**/*.jest.spec.ts"] }
}
```

Now run the tests before any conversion.

> [!NOTE]
> One TypeScript error in any spec stops the whole run. This is the first trap, and the schematic is the way out.

Checkpoint: `npx nx test legacy` → the build fails and no test runs; among the errors are `TS2349: This expression is not callable` and `TS2304: Cannot find name 'jasmine'`.

## 2. Run the schematic

The schematic is not listed in `ng g --help`. Run it through Nx, so that it matches the installed `@schematics/angular`, and pass the project name `legacy` and `--verbose`:

```bash
npx nx g @schematics/angular:refactor-jasmine-vitest --project=legacy --verbose
```

The summary says that two files were skipped. Which ones, and why do you think the schematic did not touch them?

Checkpoint: the summary reads `5 test file(s) scanned`, `3 file(s) transformed`, `2 file(s) skipped` and `1 TODO(s) added for manual review: 1x pending`.

<details>
  <summary>Answer: the two skipped files</summary>

`legacy-badge.spec.ts` (it uses `fakeAsync` and `waitForAsync` from zone.js, not Jasmine globals) and `price-client.jest.spec.ts` (Jest, not Jasmine). The schematic only knows Jasmine APIs.

</details>

## 3. Tidy up the output

The schematic writes a report into the workspace root and indents with four spaces. We keep neither.

Delete the file `jasmine-vitest-<timestamp>.md` in the workspace root and format the library with Prettier:

```bash
rm jasmine-vitest-*.md
npx prettier --write libs/legacy
```

Checkpoint: `git status --short` → among the changes, `libs/legacy/project.json` and three specs are modified, and no `jasmine-vitest-…` file is listed.

## 4. Run the converted suite

Write down first: how many tests pass, and which file fails?

Run `npx nx test legacy`.

Checkpoint: `npx nx test legacy` → `Test Files  1 failed | 3 passed` and `Tests  6 passed | 1 skipped`; the failed file is `legacy-badge.spec.ts` with `zone-testing.js is needed for the fakeAsync() test helper`.

## 5. Reproduce each trap

A green suite is not a correct suite. For each trap, run the one spec that shows it. `--filter` does not help here, because `legacy-badge.spec.ts` fails while Vitest collects files. Pick the file with `--include`.

| Trap | Name of the spec | What you see |
| --- | --- | --- |
| a `done` test that can no longer fail | `item-loader.spec.ts`, `delivers all items to the callback` | green, although it expects 99 items and the loader returns 3 |
| a test that was skipped | `rental-notifier.spec.ts`, `retries on a bounced mail` | `1 skipped`, with a `TODO` comment inside it |
| zone.js helpers without zone.js | `legacy-badge.spec.ts`, `shows ready after the timer (fakeAsync)` | the whole file fails before a test runs |

```bash
npx nx test legacy --include=libs/legacy/src/lib/item-loader.spec.ts
npx nx test legacy --include=libs/legacy/src/lib/rental-notifier.spec.ts
npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts
```

Open `item-loader.spec.ts` and find what the schematic did to `done()`.

<details>
  <summary>Answer: what happened to done()</summary>

```ts
// libs/legacy/src/lib/item-loader.spec.ts
it('delivers all items to the callback', async () => {
  new ItemLoader().load((items) => {
    expect(items.length).toBe(99);
  });
});
```

The `done()` call is gone and the test is `async` but awaits nothing. The test finishes at once and passes. The assertion runs 10 ms later, after the test has ended, and `ItemLoader` catches errors thrown by its callback, so nothing is reported.

</details>

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/item-loader.spec.ts` → `1 passed` (green with a wrong assertion).

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/rental-notifier.spec.ts` → `3 passed | 1 skipped`.

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts` → `1 failed`.

## 6. BONUS: the flag for fake timers

> [!NOTE]
> Optional. For when you finish early.

Reset the specs with `git checkout libs/legacy/src`, run the schematic again with `--fake-async`, and look at `legacy-badge.spec.ts`. The schematic now converts `fakeAsync` and `tick`. Does the file pass?

```bash
git checkout libs/legacy/src
npx nx g @schematics/angular:refactor-jasmine-vitest --project=legacy --fake-async --verbose
npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts
```

Checkpoint: `npx nx test legacy --include=libs/legacy/src/lib/legacy-badge.spec.ts` → `1 failed` with `Zone is needed for the waitForAsync() test helper but could not be found`.

<details>
  <summary>Answer: why the flag is not enough</summary>

The flag converts `fakeAsync`, it does not convert `waitForAsync`. Exercise 07b converts the rest by hand.

</details>

Exercise 07b starts from the conversion without the flag. Reset the specs, run the schematic without `--fake-async`, and tidy up as in step 3:

```bash
git checkout libs/legacy/src
npx nx g @schematics/angular:refactor-jasmine-vitest --project=legacy --verbose
rm jasmine-vitest-*.md
npx prettier --write libs/legacy
```

Checkpoint: `npx nx test legacy` → `Test Files  1 failed | 3 passed` and `Tests  6 passed | 1 skipped`, as in step 4.

<!-- exercise-nav -->

---

[« 06e Signal store](06e-signal-store.md) · [Index](README.md) · [07b Fix the traps »](07b-fix-the-traps.md)
