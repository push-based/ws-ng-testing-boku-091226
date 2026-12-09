// `npm run doctor`: checks the machine before (and every morning during) the workshop.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

// Node: engines range from package.json (^22.22.3 || ^24.15.0 || >=26)
const [major, minor, patch] = process.versions.node.split('.').map(Number);
const gte = (a, b, c) =>
  major > a || (major === a && (minor > b || (minor === b && patch >= c)));
const nodeOk =
  (major === 22 && gte(22, 22, 3)) ||
  (major === 24 && gte(24, 15, 0)) ||
  major >= 26;
check('Node ' + process.versions.node, nodeOk, `needs ${pkg.engines.node}`);

function installed(name) {
  try {
    return JSON.parse(
      readFileSync(require.resolve(`${name}/package.json`), 'utf8'),
    ).version;
  } catch {
    return null;
  }
}

let architect = null;
try {
  architect = JSON.parse(
    execSync('npm ls @angular-devkit/architect --json --all', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  );
  const versions = new Set();
  (function walk(node) {
    for (const [name, dep] of Object.entries(node.dependencies ?? {})) {
      if (name === '@angular-devkit/architect') versions.add(dep.version);
      walk(dep);
    }
  })(architect);
  const list = [...versions];
  check(
    '@angular-devkit/architect ' + list.join(', '),
    list.length > 0 && list.every((v) => v === '0.2202.8'),
    'must be 0.2202.8 (see overrides in package.json); run npm ci',
  );
} catch {
  check('@angular-devkit/architect', false, 'npm ls failed; run npm ci');
}

const vitest = installed('vitest');
check('Vitest ' + vitest, vitest?.startsWith('5.'), 'major must be 5');
const ts = installed('typescript');
check('TypeScript ' + ts, ts?.startsWith('6.0.'), 'must be 6.0.x');

try {
  const { chromium } = require('@playwright/test');
  check(
    'Playwright chromium browser',
    existsSync(chromium.executablePath()),
    'run: npx playwright install chromium',
  );
} catch {
  check(
    'Playwright chromium browser',
    false,
    'run: npm ci && npx playwright install chromium',
  );
}

// The exercise commands are bash. On Windows only Git Bash (MSYSTEM is set there) runs them unchanged.
if (process.platform === 'win32')
  check(
    'Shell: Git Bash',
    Boolean(process.env.MSYSTEM),
    'run the workshop commands in Git Bash, not in PowerShell or cmd.exe',
  );

const portFree = (port) =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, () => server.close(() => resolve(true)));
  });
for (const port of [4200, 3333])
  check(
    `Port ${port} free`,
    await portFree(port),
    'something is already listening; stop it',
  );

for (const { name, ok, detail } of results)
  console.log(`${ok ? '✔' : '✖'} ${name}${ok ? '' : `  (${detail})`}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
