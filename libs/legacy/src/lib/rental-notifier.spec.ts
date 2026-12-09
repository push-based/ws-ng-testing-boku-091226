import type { MockedObject } from 'vitest';
import { Mailer } from './mailer';
import { RentalNotifier } from './rental-notifier';

describe('RentalNotifier (Jasmine)', () => {
  let mailer: MockedObject<Mailer>;
  let notifier: RentalNotifier;

  beforeEach(() => {
    mailer = {
      send: vi.fn().mockName('Mailer.send'),
    };
    notifier = new RentalNotifier(mailer);
  });

  it('mails the member once', () => {
    mailer.send.mockReturnValue(1);
    notifier.notifyDue('member', 'Tripod');
    expect(mailer.send).toHaveBeenCalledTimes(1);
    expect(mailer.send).toHaveBeenCalledWith(
      'member@example.test',
      'Tripod is due today',
    );
  });

  it('reports success when a recipient was reached', () => {
    mailer.send.mockReturnValue(1);
    expect(notifier.notifyDue('member', 'Tripod')).toBe(true);
  });

  it('reports failure when nobody was reached', () => {
    mailer.send.mockReturnValue(0);
    expect(notifier.notifyDue('member', 'Tripod')).toBe(false);
  });

  it.skip('retries on a bounced mail', () => {
    // TODO: vitest-migration: The pending() function was converted to a skipped test (`it.skip`). See: https://vitest.dev/api/vi.html#it-skip
    // pending('retry is not implemented yet');
  });
});
