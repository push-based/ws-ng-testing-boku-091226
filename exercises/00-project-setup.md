<!-- exercise-nav-top -->
[Index](README.md) · [01a Smoke »](01a-smoke.md)

# Exercise: Project setup (pre-work)

A setup problem found a week early costs one person ten minutes. Found on day one, it costs the whole group. In this exercise we'll install the Gearbox practice repo and prove that its tests run on your laptop.

## Goal

Your machine is ready to run the workshop.

> [!NOTE]
> The commands in the exercises are written for bash and zsh. On Windows, run them in **Git Bash** (it is installed with Git for Windows). PowerShell and `cmd.exe` handle `--`, `$?`, `grep` and `>` differently, so several commands fail there. `npm run doctor` tells you when you are in the wrong shell.

## 1. Install the dependencies

The workshop is pinned to exact versions, so we install from the lock file and not from `package.json`.

You need Node `^24.15.0` (`^22.22.3` and `>=26` also work) and npm 11. Clone the repo, then run `npm ci` in the repository root.

```bash
git clone <repo-url> gearbox
cd gearbox
node -v
npm ci
```

> [!WARNING]
> Install with `npm ci`: it installs the exact versions of the lock file. `npm install` may pick newer versions than the ones the exercises were written for.

Checkpoint: `npm ci` ends without `ERR!` lines and `ls node_modules/.bin/nx` prints a path.

## 2. Install the browser

Playwright downloads its own Chromium, which needs network access to the Playwright CDN. Behind a proxy, set `HTTPS_PROXY` first.

```bash
npx playwright install chromium
```

Checkpoint: `npx playwright install chromium` → ends without an error. It prints the download progress, or nothing when Chromium is already installed.

## 3. Run the doctor

`npm run doctor` checks Node, the pinned versions of `@angular-devkit/architect`, Vitest and TypeScript, the browser, the two ports the app uses and, on Windows, the shell. You will run it again every morning.

Run `npm run doctor`.

Checkpoint: `npm run doctor` → seven lines (eight on Windows, with `Shell: Git Bash`), each starting with a check mark.

<details>
  <summary>Hint: what to do when a line starts with a cross</summary>

| Line | Fix |
| --- | --- |
| `Node …` | install a Node version from the range above |
| `@angular-devkit/architect …` | run `npm ci` again; the version must be `0.2202.8` |
| `Vitest …` | run `npm ci` again; the major version must be 5 |
| `TypeScript …` | run `npm ci` again; the version must be `6.0.x` |
| `Playwright chromium browser` | run `npx playwright install chromium` |
| `Shell: Git Bash` | open Git Bash and run the commands there, not in PowerShell or `cmd.exe` |
| `Port 4200 free` / `Port 3333 free` | stop the program that holds the port, for example an earlier `npm start` |

</details>

## 4. Run the unit tests

Before the browser, let's check the fast part.

Run the unit tests of the two projects `domain` and `ui`.

```bash
npx nx run-many -t test -p domain,ui
```

Checkpoint: `npx nx run-many -t test -p domain,ui` → `2 tasks: 2 succeeded` (or `Successfully ran target test for 2 projects`, depending on your Nx output style).

## 5. Run the end-to-end tests

The Playwright run starts the API on port 3333 and the app on port 4200 by itself, runs the tests in Chromium and stops both servers. If `npm start` is already running, Nx uses those two servers instead.

```bash
npx nx e2e gearbox-e2e -- --project=chromium
```

Nx may print `Warning: command "node apps/gearbox-api/src/main.ts" exited with non-zero status code` when it stops the API after the tests. You can ignore it.

Checkpoint: `npx nx e2e gearbox-e2e -- --project=chromium` → `5 passed`.

Well done! If every checkpoint passed, you are ready for day one. If one did not, write down the first error line and send it to the trainers before the workshop.

<!-- exercise-nav -->

---

[Index](README.md) · [01a Smoke »](01a-smoke.md)
