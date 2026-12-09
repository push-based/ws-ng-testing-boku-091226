import { createApi } from './api.ts';

const port = Number(process.env['PORT'] ?? 3333);
createApi().listen(port, () =>
  console.log(`Gearbox API listening on http://localhost:${port}`),
);
