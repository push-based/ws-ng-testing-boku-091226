<!-- exercise-nav-top -->
[« 02c Module mocking](02c-module-mocking.md) · [Index](README.md) · [03b Stub and spy »](03b-stub-and-spy.md)

# Exercise: Matcher poll

Matchers look alike and behave differently, and the wrong one lets a broken result pass. Let's predict the result of six assertions and then run them.

## Goal

Identity, structure or subset? You'll pick the matcher that compares what you mean.

## 1. Vote before you run

Reading the result is not the same as predicting it. Write down `pass` or `fail` for each of the six tests in [exercises/assets/03a-matchers.spec.ts](assets/03a-matchers.spec.ts). Keep the tests unrun until you have six answers.

> [!TIP]
> For each one, ask: does this matcher compare identity, structure or a subset?

Checkpoint: six answers, one per test, are written down.

## 2. Run the poll

Copy the file into the domain library so Vitest finds it, and run it.

```bash
cp exercises/assets/03a-matchers.spec.ts libs/domain/src/lib/matchers.poll.spec.ts
npx nx test domain --testNamePattern="matcher poll"
```

Checkpoint: `npx nx test domain --testNamePattern="matcher poll"` → `2 failed | 4 passed`.

<details>
  <summary>Answer: results and reasons</summary>

| # | Matcher | Result | Why |
| --- | --- | --- | --- |
| 1 | `toBe` on two equal objects | fails | `toBe` is `Object.is`: two object literals are two objects |
| 2 | `toEqual` with an `undefined` property | passes | `toEqual` ignores properties that are `undefined` |
| 3 | `toStrictEqual` with an `undefined` property | fails | `toStrictEqual` counts `undefined` properties |
| 4 | `toEqual` on a class instance and a plain object | passes | `toEqual` ignores the class; `toStrictEqual` would not |
| 5 | `toMatchObject` with a subset | passes | it checks "at least these fields" |
| 6 | `toThrow('')` | passes | `toThrow('text')` matches a substring and the empty string is in every message |

Self-score: one point for each of your six votes that matches. Which two surprised you? Test 6 is the one that makes a weak test look strong.

</details>

## 3. Clean up

The poll fails on purpose, so it must not stay in the repo.

```bash
rm libs/domain/src/lib/matchers.poll.spec.ts
```

Checkpoint: `npx nx test domain` → no failed tests.

<!-- exercise-nav -->

---

[« 02c Module mocking](02c-module-mocking.md) · [Index](README.md) · [03b Stub and spy »](03b-stub-and-spy.md)
