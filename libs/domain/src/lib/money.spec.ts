import { formatMoney } from './money';

describe('formatMoney', () => {
  it('formats 3600 cents as 36 euros', () => {
    expect(formatMoney(3600)).toBe('€36.00');
  });

  it('keeps the cents', () => {
    expect(formatMoney(1050)).toBe('€10.50');
  });

  it('groups thousands with a comma', () => {
    expect(formatMoney(123456)).toBe('€1,234.56');
  });
});
