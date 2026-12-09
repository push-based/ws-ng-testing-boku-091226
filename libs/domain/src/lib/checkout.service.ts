import { rentalFee } from './fees';
import type { Item } from './types';

export interface PaymentGateway {
  charge(user: string, cents: number): Promise<{ id: string }>;
}

export interface AuditLog {
  record(event: string, details: Record<string, unknown>): void;
}

export type CheckoutResult =
  { ok: true; chargeId: string; cents: number } | { ok: false; reason: string };

export class CheckoutService {
  private readonly payments: PaymentGateway;
  private readonly audit: AuditLog;

  constructor(payments: PaymentGateway, audit: AuditLog) {
    this.payments = payments;
    this.audit = audit;
  }

  async checkout(
    item: Item,
    user: string,
    from: string,
    to: string,
    member = false,
  ): Promise<CheckoutResult> {
    if (!item.available) return { ok: false, reason: 'unavailable' };
    const cents = rentalFee(item, from, to, { member });
    try {
      const charge = await this.payments.charge(user, cents);
      this.audit.record('checkout', { user, itemId: item.id, cents });
      return { ok: true, chargeId: charge.id, cents };
    } catch (error) {
      this.audit.record('payment-failed', { user, itemId: item.id, cents });
      return {
        ok: false,
        reason: error instanceof Error ? error.message : 'payment failed',
      };
    }
  }
}
