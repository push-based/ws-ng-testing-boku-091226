import { lateFee, rentalFee } from './fees';

const drill = { dailyRate: 1000 };

describe('rentalFee', () => {
  test.for([
    ['2026-03-02', '2026-03-03', 1000, {}],
    ['2026-03-02', '2026-03-04', 2000, {}],
    ['2026-03-02', '2026-03-06', 4000, {}],
    ['2026-03-02', '2026-03-09', 5000, {}],
    ['2026-03-02', '2026-03-05', 2700, { member: true }],
    ['2026-03-02', '2026-03-02', 1000, {}],
  ] as const)('%s to %s costs %i cents', ([from, to, cents, options]) => {
    expect(rentalFee(drill, from, to, options)).toBe(cents);
  });
});

describe('lateFee', () => {
  test.for([
    ['2026-03-10', '2026-03-10', 0], // on time
    ['2026-03-10', '2026-03-11', 0], // inside the grace period
    ['2026-03-10', '2026-03-12', 500], // first late day
    ['2026-03-10', '2026-03-15', 2000], // four late days
  ] as const)('due %s, returned %s: %i cents', ([dueDate, returnedAt, cents]) => {
    expect(lateFee(dueDate, returnedAt)).toBe(cents);
  });
});
