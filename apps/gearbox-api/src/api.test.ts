import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { createApi } from './api.ts';

const server = createApi();
let base = '';
before(async () => {
  await new Promise<void>((r) => server.listen(0, r));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

test('login, list rentals, error injection', async () => {
  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ username: 'member', password: 'member' }),
  });
  const { token } = (await login.json()) as { token: string };
  const res = await fetch(`${base}/api/rentals`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const rentals = (await res.json()) as unknown[];
  assert.equal(rentals.length, 4);
  const failing = await fetch(`${base}/api/items`, {
    headers: { 'x-gearbox-fail': '500' },
  });
  assert.equal(failing.status, 500);
});
