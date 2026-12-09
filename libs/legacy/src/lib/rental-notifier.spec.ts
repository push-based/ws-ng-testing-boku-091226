import { Mailer } from './mailer';
import { RentalNotifier } from './rental-notifier';

describe('RentalNotifier (Jasmine)', () => {
  let mailer: jasmine.SpyObj<Mailer>;
  let notifier: RentalNotifier;

  beforeEach(() => {
    mailer = jasmine.createSpyObj<Mailer>('Mailer', ['send']);
    notifier = new RentalNotifier(mailer);
  });

  it('mails the member once', () => {
    mailer.send.and.returnValue(1);
    notifier.notifyDue('member', 'Tripod');
    expect(mailer.send).toHaveBeenCalledOnceWith(
      'member@example.test',
      'Tripod is due today',
    );
  });

  it('reports success when a recipient was reached', () => {
    mailer.send.and.returnValue(1);
    expect(notifier.notifyDue('member', 'Tripod')).toBeTrue();
  });

  it('reports failure when nobody was reached', () => {
    mailer.send.and.returnValue(0);
    expect(notifier.notifyDue('member', 'Tripod')).toBeFalse();
  });

  it('retries on a bounced mail', () => {
    pending('retry is not implemented yet');
  });
});
