import { Poller } from './poller';

describe('Poller (Jasmine)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('polls once per interval', () => {
    const poller = new Poller();
    poller.start(1000);
    vi.advanceTimersByTime(3000);
    expect(poller.polls).toBe(3);
    poller.stop();
  });

  it('is closed on Sunday', () => {
    vi.setSystemTime(new Date('2026-03-08T10:00:00'));
    expect(new Poller().isOpenToday()).toBe(false);
  });
});
