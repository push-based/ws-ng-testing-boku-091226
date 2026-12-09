const { today } = vi.hoisted(() => ({ today: vi.fn() }));
vi.mock('./clock', () => ({ today }));

import { formatDueLabel } from './due-label';

describe('formatDueLabel', () => {
  beforeEach(() => {
    today.mockReturnValue('2026-03-10');
  });

  it('says "Due today" on the due day', () => {
    expect(formatDueLabel('2026-03-10')).toBe('Due today');
  });

  it('says "Due tomorrow" one day before', () => {
    expect(formatDueLabel('2026-03-11')).toBe('Due tomorrow');
  });

  it('counts the days after the due day', () => {
    expect(formatDueLabel('2026-03-07')).toBe('Overdue by 3 days');
  });
});
