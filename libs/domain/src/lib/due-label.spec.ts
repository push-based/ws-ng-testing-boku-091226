import { today } from './clock';
import { formatDueLabel } from './due-label';

vi.mock('./clock');


describe('formatDueLabel', () => {

  beforeEach(() => {
    vi.mocked(today).mockReturnValue(
      new Date('2026-03-10').toISOString().slice(0, 10),
    );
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
