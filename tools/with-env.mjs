// Usage: node tools/with-env.mjs KEY=value [KEY2=value] -- command args...
// Cross-platform replacement for `KEY=value command` in npm scripts.
import { spawn } from 'node:child_process';

const sep = process.argv.indexOf('--');
const env = { ...process.env };
for (const pair of process.argv.slice(2, sep)) {
  const [key, ...value] = pair.split('=');
  env[key] = value.join('=');
}
const child = spawn(process.argv.slice(sep + 1).join(' '), {
  env,
  stdio: 'inherit',
  shell: true,
});
child.on('exit', (code) => process.exit(code ?? 1));
