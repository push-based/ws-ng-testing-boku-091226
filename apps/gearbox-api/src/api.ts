import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import {
  isoDay,
  seedItems,
  seedRentals,
  seedReviews,
  users,
  type Item,
  type Rental,
} from './seed.ts';

// Knobs (read per request, so tests can change them):
//   GEARBOX_DELAY_MS        fixed latency on every /api response
//   GEARBOX_JITTER=1        random extra delay on /api/items (exercise 12a)
//   GEARBOX_JITTER_RATE     share of /api/items calls that are delayed (default 0.35)
//   GEARBOX_JITTER_MAX_MS   upper bound of that delay (default 800, minimum 200)
//   GEARBOX_TEST_API=1      enables POST /api/test/reset
// Header `x-gearbox-fail: <status>` makes a request fail with that status.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const num = (v: string | undefined, fallback: number) =>
  v === undefined || v === '' ? fallback : Number(v);

export function createApi() {
  let items: Item[] = seedItems();
  let rentals: Rental[] = seedRentals(items);
  items.forEach(
    (i) =>
      (i.available = !rentals.some((r) => r.itemId === i.id && !r.returnedAt)),
  );

  const reset = () => {
    items = seedItems();
    rentals = seedRentals(items);
    items.forEach(
      (i) =>
        (i.available = !rentals.some(
          (r) => r.itemId === i.id && !r.returnedAt,
        )),
    );
  };

  const send = (res: ServerResponse, status: number, body?: unknown) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  };

  const readJson = async (req: IncomingMessage): Promise<any> => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  // The token is the username: good enough for a teaching app, not for production.
  const currentUser = (req: IncomingMessage) => {
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    return users.find((u) => `token-${u.username}` === token);
  };

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;
    const method = req.method ?? 'GET';

    const delay = num(process.env['GEARBOX_DELAY_MS'], 0);
    if (delay > 0) await sleep(delay);
    if (process.env['GEARBOX_JITTER'] === '1' && path === '/api/items') {
      const max = Math.max(200, num(process.env['GEARBOX_JITTER_MAX_MS'], 800));
      if (Math.random() < num(process.env['GEARBOX_JITTER_RATE'], 0.35))
        await sleep(200 + Math.random() * (max - 200));
    }

    const fail = req.headers['x-gearbox-fail'];
    if (fail)
      return send(res, Number(fail) || 500, {
        message: `Injected failure ${fail}`,
      });

    if (path === '/api/health') return send(res, 200, { ok: true });

    if (path === '/api/test/reset' && method === 'POST') {
      if (process.env['GEARBOX_TEST_API'] !== '1')
        return send(res, 404, { message: 'Not found' });
      reset();
      return send(res, 204);
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const { username, password } = await readJson(req);
      const user = users.find(
        (u) => u.username === username && u.password === password,
      );
      if (!user)
        return send(res, 401, { message: 'Invalid username or password' });
      return send(res, 200, {
        token: `token-${user.username}`,
        user: { username: user.username, role: user.role },
      });
    }

    const user = currentUser(req);

    if (path === '/api/me' && method === 'GET') {
      return user
        ? send(res, 200, { username: user.username, role: user.role })
        : send(res, 401, { message: 'Not signed in' });
    }

    if (path === '/api/items' && method === 'GET') {
      const q = (url.searchParams.get('q') ?? '').toLowerCase();
      const category = url.searchParams.get('category');
      const onlyAvailable = url.searchParams.get('available') === 'true';
      const result = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) &&
          (!category || i.category === category) &&
          (!onlyAvailable || i.available),
      );
      return send(res, 200, result);
    }

    const itemMatch = path.match(/^\/api\/items\/(\d+)(\/reviews)?$/);
    if (itemMatch) {
      const item = items.find((i) => i.id === Number(itemMatch[1]));
      if (!item) return send(res, 404, { message: 'Item not found' });
      if (itemMatch[2])
        return method === 'GET'
          ? send(res, 200, seedReviews(item.id))
          : send(res, 405);
      if (method === 'GET') return send(res, 200, item);
      if (user?.role !== 'admin')
        return send(res, user ? 403 : 401, { message: 'Admins only' });
      if (method === 'PUT') {
        const { name, description, dailyRate, category } = await readJson(req);
        Object.assign(item, {
          name: name ?? item.name,
          description: description ?? item.description,
          dailyRate: dailyRate ?? item.dailyRate,
          category: category ?? item.category,
        });
        return send(res, 200, item);
      }
      if (method === 'DELETE') {
        items = items.filter((i) => i !== item);
        return send(res, 204);
      }
    }

    if (path === '/api/rentals' || path.startsWith('/api/rentals/')) {
      if (!user) return send(res, 401, { message: 'Not signed in' });
      if (path === '/api/rentals' && method === 'GET') {
        return send(
          res,
          200,
          rentals.filter(
            (r) => user.role === 'admin' || r.user === user.username,
          ),
        );
      }
      if (path === '/api/rentals' && method === 'POST') {
        const { itemId, days } = await readJson(req);
        const item = items.find((i) => i.id === itemId);
        if (!item) return send(res, 404, { message: 'Item not found' });
        if (!item.available)
          return send(res, 409, { message: 'Item is not available' });
        if (!Number.isInteger(days) || days < 1 || days > 30)
          return send(res, 400, { message: 'Days must be 1 to 30' });
        item.available = false;
        const rental: Rental = {
          id: Math.max(0, ...rentals.map((r) => r.id)) + 1,
          itemId: item.id,
          itemName: item.name,
          user: user.username,
          from: isoDay(0),
          dueDate: isoDay(days),
          returnedAt: null,
        };
        rentals.push(rental);
        return send(res, 201, rental);
      }
      const returnMatch = path.match(/^\/api\/rentals\/(\d+)\/return$/);
      if (returnMatch && method === 'POST') {
        const rental = rentals.find((r) => r.id === Number(returnMatch[1]));
        if (!rental) return send(res, 404, { message: 'Rental not found' });
        if (rental.user !== user.username && user.role !== 'admin')
          return send(res, 403, { message: 'Not your rental' });
        if (rental.returnedAt)
          return send(res, 409, { message: 'Already returned' });
        rental.returnedAt = isoDay(0);
        const item = items.find((i) => i.id === rental.itemId);
        if (item) item.available = true;
        return send(res, 200, rental);
      }
    }

    return send(res, 404, { message: 'Not found' });
  }

  return createServer((req, res) => {
    handle(req, res).catch((e) => send(res, 500, { message: String(e) }));
  });
}
