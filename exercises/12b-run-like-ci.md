<!-- exercise-nav-top -->
[« 12a Flake hunt](12a-flake-hunt.md) · [Index](README.md) · [12c Capstone: return an item »](12c-capstone-return-item.md)

# Exercise: Run it in CI

A suite that is green on your machine has proven little until it runs for every change, on a clean machine, without you. Here we add the test steps to the workflow of this repository and let it check a pull request: first green, then red, with a report to open.

## Goal

Your tests run in a pipeline for every pull request, and you can read a red run.

> [!NOTE]
> You need push access to the repository. Accept the invitation from your trainer first (it is in your GitHub notifications and in your email).

> [!NOTE]
> We work on a fresh branch from `main`, so the run does not depend on the state of your exercises. Your own work stays on the branch you are on now.

## 1. A branch for your pipeline

Save your work, then create a branch from the latest `main`. Replace `<your-name>` with a short name of your own, here and in every later command:

```bash
git add -A
git commit -m "my work so far"
git fetch origin
git switch -c ci-<your-name> origin/main
```

Open `.github/workflows/ci.yml`. The job is ready except for the steps that run something. From top to bottom it:

- starts for every pull request;
- checks out the code with its history, and installs Node and the dependencies;
- lets `nrwl/nx-set-shas` work out the two commits to compare: your branch and `main`;
- installs Chromium for the end-to-end tests;
- uploads the Playwright report when a step failed.

Checkpoint: `grep -c "TODO" .github/workflows/ci.yml` → `2`.

## 2. Run the checks

Replace the two `TODO` comments with two steps:

1. Lint, typecheck, test and build, for the affected projects only.
2. The end-to-end tests of the affected projects, in Chromium only.

`nx affected` compares the two commits and runs a target only for the projects the change can reach. The end-to-end tests get their own step because `-- --project=chromium` is an argument for Playwright, and the other targets would not understand it.

<details>
  <summary>Solution: the two steps</summary>

```yaml
# .github/workflows/ci.yml
      - run: npx nx affected -t lint typecheck test build
      - run: npx nx affected -t e2e --output-style=stream -- --project=chromium
```

Keep the indentation: both lines start at the same column as the `- uses:` lines around them.

</details>

Commit, push, and open a pull request:

```bash
git commit -am "ci: run the checks"
git push -u origin ci-<your-name>
```

Git prints a link that ends in `/pull/new/ci-<your-name>`. Open it and click _Create pull request_. Do not merge the pull request, now or later. On its page the check `CI / verify` appears. Click it to follow the log.

Checkpoint: after about a minute the pull request shows a green check. In the log, the first step ends with `Successfully ran targets lint, typecheck, test, build for 7 projects`, and the end-to-end step prints `Running 5 tests using 1 worker` and `5 passed`.

All 7 projects ran because a change to the workflow file counts as a change to every project. On your machine the same suite used several workers. GitHub sets the environment variable `CI`, and the Playwright preset of this workspace reads it: one worker, two retries for a failed test, and no `test.only`.

## 3. Break it: a failing test

In `apps/gearbox-e2e/src/example.spec.ts` change `'Welcome'` to `'Goodbye'`, then commit and push:

```bash
git commit -am "break: the heading"
git push
```

Checkpoint: the run turns red in the end-to-end step, with `Expected substring: "Goodbye"`, `Retry #1`, `Retry #2`, and at the end `1 failed` and `4 passed`.

The test ran three times, because CI retries a failed test twice. The first retry records a trace. The last step of the job kept the report for you: open the _Summary_ page of the run, download the artifact `playwright-report` at the bottom, unzip it and open it:

```bash
npx playwright show-report <path to the unzipped folder>
```

Checkpoint: the report lists `has title` as failed, with the tabs _Run_, _Retry #1_ and _Retry #2_. The _Retry #1_ tab has a trace: open it and find the heading the test read.

## 4. Break it: a forgotten `test.only`

Change `'Goodbye'` back to `'Welcome'`. Then make the mistake everybody makes once: in the same file change `test(` to `test.only(`, as if you had been debugging this one test. Commit and push:

```bash
git commit -am "break: a forgotten test.only"
git push
```

Checkpoint: the run turns red in the first step, with `Unexpected focused test` and the rule name `playwright/no-focused-test`. The end-to-end step did not run.

On your machine `test.only` is silent: the other tests are skipped and the run is green. In CI the lint rule catches it before a browser starts. Behind it sits a second net: with `CI` set, Playwright itself refuses a `test.only`.

Remove `.only`, then commit and push once more:

```bash
git commit -am "fix: no test.only"
git push
```

Checkpoint: the pull request shows a green check again.

Close the pull request without merging it (_Close pull request_ at the bottom of its page), and go back to your own work with `git switch -`.

## 5. BONUS: your own work in CI

> [!NOTE]
> Optional. For when you finish early.

Does the work of three days pass on a clean machine? Bring the workflow to your own branch and open a second pull request for it:

```bash
git switch -c work-<your-name>
git merge ci-<your-name>
git push -u origin work-<your-name>
```

If the merge reports a conflict, keep your version of the file. Open the pull request from the link Git prints, as before.

Checkpoint: the run finishes. If it is red, the first red step names the test or the lint rule that does not survive a clean machine. Fix it and push again, or close the pull request without merging it.

<!-- exercise-nav -->

---

[« 12a Flake hunt](12a-flake-hunt.md) · [Index](README.md) · [12c Capstone: return an item »](12c-capstone-return-item.md)
