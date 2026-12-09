import { lateFee, rentalFee } from './fees';

const drill = { dailyRate: 1000 };

describe('rentalFee', () => {
  test.for([
    ['2026-03-02', '2026-03-03', 1000, {}],
    ['2026-03-02', '2026-03-04', 2000, {}],
    ['2026-03-02', '2026-03-06', 4000, {}],
  ] as const)('%s to %s costs %i cents', ([from, to, cents, options]) => {
    expect(rentalFee(drill, from, to, options)).toBe(cents);
  });
});

describe('lateFee', () => {
  it('charges 500 cents per day after the grace period', () => {
    expect(lateFee('2026-03-10', '2026-03-13')).toBe(1000);
  });

  it('charges nothing inside the grace period', () => {
    expect(lateFee('2026-03-10', '2026-03-11')).toBe(0);
  });
});
