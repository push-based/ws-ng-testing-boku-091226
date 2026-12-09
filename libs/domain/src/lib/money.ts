const euro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
});

export function formatMoney(cents: number): string {
  return euro.format(cents / 100);
}
