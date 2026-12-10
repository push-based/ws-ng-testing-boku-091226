/** The only place that reads the wall clock for labels. Tests mock this module. */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function yesterday(): string {
  return 'yesterday';
}
