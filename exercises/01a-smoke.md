<!-- exercise-nav-top -->
[« 00 Project setup (pre-work)](00-project-setup.md) · [Index](README.md) · [01b First test: `isOverdue` »](01b-first-test-isoverdue.md)

# Exercise: Smoke

A fast first run tells you that the setup works before any test is written. Let's run every test level of Gearbox once: unit, component and end-to-end.

## Goal

Test levels matter for everything that follows. You'll be able to tell them apart: unit, component and end-to-end.

## 1. Run the smoke script

The script runs the unit tests of `domain`, the component tests of `ui` and one Playwright test.

```bash
npm run smoke
```

Checkpoint: `npm run smoke` → the first Nx run ends with `Successfully ran target test for 2 projects`, the second prints `1 passed` and ends with `Successfully ran target e2e for project gearbox-e2e`.

## 2. Find one test per level

A test belongs to a level because of what it needs to run, not because of its name. We will use this in the next exercises.

Open these three files and read the first test in each.

- `apps/gearbox-e2e/src/example.spec.ts`
- `libs/domain/src/lib/fees.spec.ts`
- `libs/ui/src/lib/feedback.spec.ts`

Which of the three needs a browser? Which one renders an Angular component? Which one only calls a function? Name the level of each: unit, component or end-to-end.

Checkpoint: you can answer the three questions above out loud to your neighbour.

<details>
  <summary>Answer: the level of each file</summary>

| File | What it needs | Level |
| --- | --- | --- |
| `example.spec.ts` | a browser (Playwright opens the page) | end-to-end |
| `feedback.spec.ts` | an Angular component (`TestBed.createComponent`) | component |
| `fees.spec.ts` | only a function call (`rentalFee`, `lateFee`) | unit |

</details>

<!-- exercise-nav -->

---

[« 00 Project setup (pre-work)](00-project-setup.md) · [Index](README.md) · [01b First test: `isOverdue` »](01b-first-test-isoverdue.md)
