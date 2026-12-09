import { CheckoutService, type PaymentGateway } from './checkout.service';
import { InMemoryAuditLog } from './in-memory-audit-log';
import type { Item } from './types';

const drill: Item = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

describe('CheckoutService', () => {
  let charge: ReturnType<typeof vi.fn<PaymentGateway['charge']>>;
  let audit: InMemoryAuditLog;
  let service: CheckoutService;

  beforeEach(() => {
    charge = vi.fn<PaymentGateway['charge']>();
    audit = new InMemoryAuditLog();
    service = new CheckoutService({ charge }, audit);
  });

  it('charges the rental fee and returns the charge id', async () => {
    charge.mockResolvedValue({ id: 'ch_1' });

    const result = await service.checkout(
      drill,
      'member',
      '2026-03-02',
      '2026-03-05',
    );

    expect(result).toEqual({ ok: true, chargeId: 'ch_1', cents: 3000 });
    expect(charge).toHaveBeenCalledExactlyOnceWith('member', 3000);
  });

  it('writes one audit entry with the amount after a successful payment', async () => {
    charge.mockResolvedValue({ id: 'ch_1' });

    await service.checkout(drill, 'member', '2026-03-02', '2026-03-05');

    expect(audit.entries).toEqual([
      {
        event: 'checkout',
        details: { user: 'member', itemId: 7, cents: 3000 },
      },
    ]);
  });

  it('returns the reason and audits a declined payment', async () => {
    charge.mockRejectedValue(new Error('card declined'));

    const result = await service.checkout(
      drill,
      'member',
      '2026-03-02',
      '2026-03-05',
    );

    expect(result).toEqual({ ok: false, reason: 'card declined' });
    expect(audit.has('payment-failed')).toBe(true);
    expect(audit.has('checkout')).toBe(false);
  });

  it('does not charge anyone for an unavailable item', async () => {
    const result = await service.checkout(
      { ...drill, available: false },
      'member',
      '2026-03-02',
      '2026-03-05',
    );

    expect(result).toEqual({ ok: false, reason: 'unavailable' });
    expect(charge).not.toHaveBeenCalled();
    expect(audit.entries).toHaveLength(0);
  });
});
