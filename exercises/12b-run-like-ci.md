<!-- exercise-nav-top -->
[« 12a Flake hunt](12a-flake-hunt.md) · [Index](README.md) · [12c Capstone: return an item »](12c-capstone-return-item.md)

# Exercise: Run it like CI

A suite that is green on your machine can still fail in a pipeline, because CI runs it with other settings. Here we'll run the end-to-end suite the way a pipeline does: with the CI settings, split into two shards, and merged into one report. Everything happens on your machine.

## Goal

A pipeline runs your suite differently from your machine. You'll know the differences and reproduce them locally.

> [!NOTE]
> The test counts in the checkpoints assume the earlier exercises without their bonus steps. On your own branch they can differ. What must hold: shard 1 plus shard 2 equals the merged total, and the merged total is 2 higher than the unsharded run.

> [!WARNING]
> `reuseExistingServer` is on. Stop servers that are still running from earlier exercises before you start: `npm run doctor` must print `✔ Port 4200 free` and `✔ Port 3333 free`.

## 1. Read the workflow

Open `.github/workflows/ci.yml`. It has three jobs. Find what each job runs, which jobs run at the same time, and what the pipeline keeps when a test fails.

<details>
  <summary>Answer: the three jobs</summary>

1. `checks` installs with `npm ci` and runs `npx nx affected -t lint typecheck test build`: only the projects a change touched, and the projects that depend on them. `nrwl/nx-set-shas` finds the commit to compare with. The Nx cache is kept between runs, and the "Run workflow" button runs `run-many` on every project instead.
2. `e2e` runs twice at the same time, once per shard (`matrix.shard: [1, 2]`). It installs only Chromium (the browser is cached between runs), runs `npx nx affected -t e2e -- --project=chromium --shard=N/2` and uploads its blob report.
3. `e2e-report` waits for both shards, merges their blob reports into one HTML report with the traces, and uploads it as the artifact `playwright-report`. You do the same by hand in steps 4 and 5.

</details>

Checkpoint: you can name the job that runs twice in parallel, and why it uploads a blob report instead of an HTML report (two HTML reports cannot be merged; blob reports can).

## 2. Run with the CI settings

Pipelines set the environment variable `CI`. The Playwright preset of this workspace reads it. Add a script to `package.json` that sets it:

```jsonc
// package.json, inside "scripts"
"e2e:ci": "node tools/with-env.mjs CI=1 -- nx e2e gearbox-e2e --skip-nx-cache --output-style=stream -- --project=chromium",
```

Before you run it, predict what changes with `CI` set. Write down your guess for four things: the number of workers, retries, `test.only`, and the reports that are written. Then run it:

```bash
npm run e2e:ci
```

Checkpoint: `npm run e2e:ci` → `Running 15 tests using 1 worker` and `15 passed`; the folder `dist/.playwright/apps/gearbox-e2e/blob-report` exists.

<details>
  <summary>Answer: what CI changes</summary>

With `CI` set, the preset uses one worker, retries a failed test twice, forbids `test.only`, and writes a blob report next to the HTML report. Without it you saw several workers, no retries and no blob report.

</details>

## 3. Break it: a forgotten `test.only`

In `apps/gearbox-e2e/src/example.spec.ts` change `test(` to `test.only(`. On a laptop this runs one test and skips the rest. Run the CI script, then remove the `.only` and run it again.

Checkpoint: `npm run e2e:ci` with the break → `Error: item focused with '.only' is not allowed due to the 'forbidOnly' option`, and no test runs; restored → `15 passed`.

## 4. Two shards

A shard is a slice of the suite. Two machines can each run one. Every shard writes a blob report; we give each its own file so the second run does not overwrite the first.

```bash
node tools/with-env.mjs PLAYWRIGHT_BLOB_OUTPUT_FILE=blob-shards/shard-1.zip -- npm run e2e:ci -- --shard=1/2
node tools/with-env.mjs PLAYWRIGHT_BLOB_OUTPUT_FILE=blob-shards/shard-2.zip -- npm run e2e:ci -- --shard=2/2
```

Checkpoint: the two commands above → the first prints `Running 9 tests using 1 worker, shard 1 of 2` and `9 passed`, the second `Running 8 tests using 1 worker, shard 2 of 2` and `8 passed`.

Checkpoint: `ls apps/gearbox-e2e/blob-shards` → `shard-1.zip` and `shard-2.zip`.

<details>
  <summary>Answer: why 9 + 8 = 17 and not 15</summary>

The `setup` project signs in the two users. Both shards depend on it, so its two tests run in each shard.

</details>

## 5. Merge the reports

```bash
npx playwright merge-reports --reporter list apps/gearbox-e2e/blob-shards
npx playwright merge-reports --reporter html apps/gearbox-e2e/blob-shards
```

Open the merged report with `npx playwright show-report playwright-report` and find a test from each shard.

Checkpoint: `npx playwright merge-reports --reporter list apps/gearbox-e2e/blob-shards` → the output ends with `17 passed`.

Checkpoint: `ls playwright-report` → `index.html` (the HTML merge writes the folder `playwright-report` in the repository root).

## 6. Keep the output out of git

Add two lines to `.gitignore`:

```gitignore
# .gitignore
blob-shards
/playwright-report
```

Checkpoint: `git status --short` → `package.json` and `.gitignore` are among the changes, and neither `blob-shards` nor `playwright-report` appears.

<!-- exercise-nav -->

---

[« 12a Flake hunt](12a-flake-hunt.md) · [Index](README.md) · [12c Capstone: return an item »](12c-capstone-return-item.md)
