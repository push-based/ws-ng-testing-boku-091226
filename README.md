# Gearbox: Angular testing workshop practice app

A small gear-rental app (Angular 22, zoneless, Vitest 5, Playwright 1.65, Nx 24) used as practice material
for the three-day Angular testing workshop. It is teaching material, not a product: a few bugs are in the code
on purpose, and the exercises ask you to find and fix them.

## Workshop information

BOKU · 9 December 2026 · Vienna

- Workshop information and slides: [Google Drive folder](https://drive.google.com/drive/folders/1DSFI5SyAVbpYE6c-BR5Wj7J_ScayVfTU)
- Exercises: [exercises/README.md](exercises/README.md). Read them in the browser on GitHub; every step ends with a `Checkpoint:` line.
- Solutions: the `solutions` branch has one commit per exercise. Try the exercise first.
- Feedback: your trainer shares the form on the last day.

## Install

You need Node `^24.15.0` (recommended; `^22.22.3` and `>=26` also work) and npm 11.

```bash
npm ci
npx playwright install chromium
npm run doctor
```

On Windows, run all commands in Git Bash. The exercises use bash syntax.

`npm run doctor` prints a check mark or a cross per requirement and exits with 1 if something is missing.
Run it again every morning. Network access is needed for the npm registry and the Playwright browser download.

## Run

| Command                                        | What it does                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npm start`                                    | API on `http://localhost:3333` and app on `http://localhost:4200` (the dev server proxies `/api`) |
| `npm run api`                                  | the API alone                                                                                     |
| `npm run smoke`                                | unit tests, component tests and one end-to-end test                                               |
| `npx nx test domain`                           | unit tests of one project (`domain`, `ui`, `data-access`, `gearbox`)                              |
| `npx nx e2e gearbox-e2e -- --project=chromium` | all Playwright tests (starts the API and the app if they are not running)                         |
| `npm run e2e:slow` / `npm run e2e:jitter`      | the same, against a slow API / an API with random delays                                          |
| `npm run mutate`                               | mutation testing of `libs/domain` with Stryker (report in `reports/mutation/`)                    |

Demo accounts: `member` / `member` and `admin` / `admin`.

If `npm start` is running, stop it before `nx e2e` (Nx would try to start the same ports a second time), or
run `npx playwright test --project=chromium` inside `apps/gearbox-e2e`, which reuses running servers.

## Layout

- `apps/gearbox`: the Angular app. `apps/gearbox-e2e`: Playwright tests. `apps/gearbox-api`: in-memory API (`node:http`).
- `libs/domain`: framework-free TypeScript, plain Vitest. `libs/ui`, `libs/data-access`: Angular libraries.
- `libs/legacy`: Jasmine and Jest specs for the migration exercise (see its README).
- `tools/`: `doctor.mjs` and a small cross-platform env helper.

The API has switches for the exercises: `GEARBOX_DELAY_MS` (latency), `GEARBOX_JITTER=1` (random delays on
`/api/items`, tune with `GEARBOX_JITTER_RATE` and `GEARBOX_JITTER_MAX_MS`), and the request header
`x-gearbox-fail: 500` (make that request fail).
