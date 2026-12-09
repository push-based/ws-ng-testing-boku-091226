import { ReminderScheduler } from './reminder-scheduler';
import type { Rental } from './types';

const rental = (overrides: Partial<Rental> = {}): Rental => ({
  id: 1,
  itemId: 1,
  itemName: 'Tripod',
  user: 'member',
  from: '2026-03-08',
  dueDate: '2026-03-10',
  returnedAt: null,
  ...overrides,
});

const notify = vi.fn();
let scheduler: ReminderScheduler | undefined;

function start(rentals: Rental[]): void {
  scheduler = new ReminderScheduler(1000, () => rentals, notify);
  scheduler.start();
}

describe('ReminderScheduler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-10T09:00:00Z'));
  });

  afterEach(() => {
    scheduler?.stop();
    vi.useRealTimers();
  });

  it('stays quiet when nothing is due today', () => {
    start([]);
    vi.advanceTimersByTime(2000);
    expect(notify).not.toHaveBeenCalled();
  });

  it('notifies once per interval about rentals due today', () => {
    start([rental()]);
    vi.advanceTimersByTime(3000);
    expect(notify).toHaveBeenCalledTimes(3);
  });

  it('ignores a rental that was already returned', () => {
    start([rental({ returnedAt: '2026-03-10T08:00:00Z' })]);
    vi.advanceTimersByTime(1000);
    expect(notify).not.toHaveBeenCalled();
  });

  it('ignores rentals due on another day', () => {
    start([
      rental({ id: 2, dueDate: '2026-03-09' }),
      rental({ id: 3, dueDate: '2026-03-11' }),
    ]);
    vi.advanceTimersByTime(1000);
    expect(notify).not.toHaveBeenCalled();
  });

  it('stops notifying once the due day is over', () => {
    start([rental()]);
    vi.advanceTimersByTime(1000);
    vi.setSystemTime(new Date('2026-03-11T00:30:00Z'));
    vi.advanceTimersByTime(1000);
    expect(notify).toHaveBeenCalledTimes(1);
  });
});
