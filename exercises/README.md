# Exercises

Hands-on exercises for the three-day Angular testing workshop. Read them in the browser (on GitHub), not in the editor, and work in your own clone of the repo.

## How an exercise works

- Every step ends with a line that starts with `Checkpoint:`. It names the command to run and what you should see. If you see something else, stop and fix it before you go on.
- Hints and solutions sit behind `<details>` reveals. The label says what a reveal holds: `Hint`, `Skeleton`, `Solution` or `Answer`. Try first, open a skeleton if you are stuck, open the solution last. Commands you have to run are never hidden.
- When a step needs a new file, it says "Create the new file" and gives you the start of the file to paste: imports, test data and the frame of the test. Dates and other test data are always given in the step.
- Where an exercise writes a test, the last step breaks the code under test and the test must turn red. A test that cannot fail is decoration.
- Steps marked BONUS and exercises marked (bonus) are optional. Do them when you finish an exercise early.

## Commands that behave differently from what you may expect

| Project | Run one test by name | Why |
| --- | --- | --- |
| `domain` (plain Vitest) | `npx nx test domain --testNamePattern=isOverdue` | Nx reserves `-t`: `npx nx test domain -t isOverdue` silently runs every test |
| `ui`, `data-access`, `gearbox`, `legacy` (Angular builder) | `npx nx test ui --filter=RentDialog` | the builder's own option; quote names with spaces: `--filter="CD lab"` |
| one spec file of `legacy` | `npx nx test legacy --include=libs/legacy/src/lib/item-loader.spec.ts` | picks the file, so a broken neighbour cannot hide the result |

Your Nx output style may show a summary instead of the test lines. Add `--output-style=static` to any command to print everything, and keep `-- --project=chromium` at the end of the Playwright commands.

A run with a filter lists the other tests as skipped, for example `3 passed | 42 skipped`. The checkpoints quote the passed part only.

Every command runs from the repository root.

## Index

| # | Exercise | Slide deck | Minutes | You'll learn |
| --- | --- | --- | --- | --- |
| 00 | [Project setup (pre-work)](00-project-setup.md) | pre-work | 20 | install the repo, run the doctor, run unit and end-to-end tests once |
| 01a | [Smoke](01a-smoke.md) | Testing Fundamentals | 4 | run every test level once and name one test per level |
| 01b | [First test: `isOverdue`](01b-first-test-isoverdue.md) | Testing Fundamentals | 16 | write a first test that catches a bug on a boundary |
| 01c | [Push it down](01c-push-it-down.md) | Testing Fundamentals | 10 | replace a browser test for a price with a unit test, and compare speed and failure message |
| 02a | [Coverage thresholds](02a-coverage-thresholds.md) | Vitest Fundamentals | 14 | make coverage a gate, and see why a branch can be open at 100 percent of lines |
| 02b | [Table-driven fees](02b-table-driven-fees.md) | Vitest Fundamentals | 10 | write one table of cases with `test.for` |
| 02c | [Module mocking](02c-module-mocking.md) | Vitest Fundamentals | 17 | replace a module with `vi.mock` and `vi.hoisted` in plain Vitest |
| 03a | [Matcher poll](03a-matcher-poll.md) | Unit Testing Patterns | 6 | predict what `toBe`, `toEqual`, `toStrictEqual`, `toMatchObject` and `toThrow` accept |
| 03b | [Stub and spy](03b-stub-and-spy.md) | Unit Testing Patterns | 20 | choose stub, spy or fake, and test the payment failure path |
| 03c | [Controlling time](03c-controlling-time.md) | Unit Testing Patterns | 15 | use fake timers without leaking them into other tests |
| 04a | [`RentDialog`](04a-rent-dialog.md) | Component Testing | 24 | test a standalone component through its DOM with `inputBinding` and `outputBinding` |
| 04b | [CD lab](04b-cd-lab.md) | Component Testing | 12 | predict when a zoneless OnPush component renders, and fix the component with a signal |
| 05a | [Directive](05a-directive.md) | Advanced Component Testing | 14 | test an attribute directive with `TestBed.createDirective` |
| 05b | [`@defer` states (bonus)](05b-defer-states.md) | Advanced Component Testing | 12 | drive placeholder, loading and complete states by hand |
| 05c | [Debounced search](05c-debounced-search.md) | Advanced Component Testing | 16 | prove a debounce with fake timers, red before green |
| 06a | [Guard with DI](06a-guard-with-di.md) | Testing Services, HTTP and RxJS | 10 | replace a dependency in the injector and test a function that calls `inject()` |
| 06b | [`ItemsApi` HTTP](06b-items-api-http.md) | Testing Services, HTTP and RxJS | 20 | test an HTTP service with `HttpTestingController` and `verify()` |
| 06c | [`httpResource` component](06c-httpresource-component.md) | Testing Services, HTTP and RxJS | 16 | test loading, error and success of a component built on `httpResource` |
| 06d | [Search stream marbles (bonus)](06d-search-stream-marbles.md) | Testing Services, HTTP and RxJS | 12 | show with a marble test that `switchMap` discards a stale response |
| 06e | [Signal store](06e-signal-store.md) | Testing Services, HTTP and RxJS | 8 | test signals and computed values directly, and an effect with `TestBed.tick()` |
| 07a | [Run the schematic](07a-run-the-schematic.md) | Migrating to Vitest | 18 | migrate Jasmine specs with the Angular schematic and reproduce what it hides |
| 07b | [Fix the traps](07b-fix-the-traps.md) | Migrating to Vitest | 22 | repair `done`, `pending` and `fakeAsync` tests so they can fail again |
| 07c | [Jest to Vitest (bonus)](07c-jest-to-vitest.md) | Migrating to Vitest | 15 | convert a Jest spec and replace a relative mock by a parameter |
| 08a | [Review AI-written tests](08a-review-ai-written-tests.md) | AI-Assisted Testing | 20 | judge AI-written tests with a checklist |
| 08b | [Kill the survivors (bonus)](08b-kill-the-survivors.md) | Mutation Testing | 20 | read a mutation report and write the tests that kill the survivors |
| 09a | [First Playwright run](09a-first-playwright-run.md) | Playwright Fundamentals | 12 | run Playwright through Nx and read the report, with web-first assertions |
| 09b | [Projects](09b-projects.md) | Playwright Fundamentals | 12 | configure browser and device projects |
| 09c | [Locators](09c-locators.md) | Locators | 15 | replace CSS locators by role-based locators |
| 10a | [Rent journey](10a-rent-journey.md) | Actions and Assertions | 22 | write the find-and-rent journey and keep it stable on a slow API |
| 10b | [Page objects + fixture](10b-page-objects-fixture.md) | Page Objects and Fixtures | 20 | move a journey into page objects supplied by a fixture |
| 11a | [Network mocking](11a-network-mocking.md) | Network Mocking | 15 | test loading and error states by mocking the network |
| 11b | [Auth state per role](11b-auth-state-per-role.md) | Authentication | 14 | log in once and reuse the state per role |
| 11c | [Debug a broken suite](11c-debug-broken-suite.md) | Debugging Playwright Tests | 16 | find a wrong locator and wrong data with the trace viewer |
| 12a | [Flake hunt](12a-flake-hunt.md) | Flaky Tests and CI | 20 | reproduce a flaky test, expose it with `--repeat-each` and fix it |
| 12b | [Run it like CI](12b-run-like-ci.md) | Flaky Tests and CI | 12 | run the suite with CI settings, split it into shards and merge the reports |
| 12c | [Capstone: return an item](12c-capstone-return-item.md) | Capstone and Wrap-Up | 34 | write two specs for returning an item, with page objects and mocking |

Minutes are the median for a mid-level developer.
