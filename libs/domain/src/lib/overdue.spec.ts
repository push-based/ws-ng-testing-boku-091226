// libs/domain/src/lib/overdue.spec.ts
import { isOverdue } from './overdue';

describe('isOverdue', () => {
  const rental = { dueDate: '2026-03-10', returnedAt: null };

  it('is not overdue before the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-09T12:00:00Z'))).toBe(false);
  });

  it('is not overdue on the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-10T12:00:00Z'))).toBe(false);
  });

  it('is overdue the day after the due day', () => {
    expect(isOverdue(rental, new Date('2026-03-11T12:00:00Z'))).toBe(true);
  });

  it('is never overdue once the item is returned', () => {
    const returned = {
      dueDate: '2026-03-10',
      returnedAt: '2026-03-12T09:00:00Z',
    };
    const now = new Date('2026-04-01T12:00:00Z');

    expect(isOverdue(returned, now)).toBe(false);
  });
});
