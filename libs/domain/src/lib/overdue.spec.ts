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
});
