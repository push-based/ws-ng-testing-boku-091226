import { ReminderScheduler } from './reminder-scheduler';
import type { Rental } from './types';

const dueToday: Rental = {
  id: 1,
  itemId: 1,
  itemName: 'Tripod',
  user: 'member',
  from: '2026-03-08',
  dueDate: '2026-03-10',
  returnedAt: null,
};

const notify = vi.fn();

describe('ReminderScheduler', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-10T09:00:00Z'));
  });

  it('stays quiet when nothing is due today', () => {
    const scheduler = new ReminderScheduler(1000, () => [], notify);
    scheduler.start();
    vi.advanceTimersByTime(2000);
    expect(notify).not.toHaveBeenCalled();
    scheduler.stop();
  });

  it('notifies once per interval about rentals due today', () => {
    const scheduler = new ReminderScheduler(1000, () => [dueToday], notify);
    scheduler.start();
    vi.advanceTimersByTime(3000);
    expect(notify).toHaveBeenCalledTimes(3);
  });
});
