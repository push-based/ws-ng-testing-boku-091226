import { Poller } from './poller';

describe('Poller (Jasmine)', () => {
  beforeEach(() => jasmine.clock().install());
  afterEach(() => jasmine.clock().uninstall());

  it('polls once per interval', () => {
    const poller = new Poller();
    poller.start(1000);
    jasmine.clock().tick(3000);
    expect(poller.polls).toBe(3);
    poller.stop();
  });

  it('is closed on Sunday', () => {
    jasmine.clock().mockDate(new Date('2026-03-08T10:00:00'));
    expect(new Poller().isOpenToday()).toBeFalse();
  });
});
