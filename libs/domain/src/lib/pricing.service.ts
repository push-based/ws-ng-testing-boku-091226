import type { Item } from './types';

export interface Quote {
  rentalCents: number;
  depositCents: number;
  totalCents: number;
}

/** Framework-free pricing rules. Stryker target for exercise 08. */
export class PricingService {
  /** Loyalty discount in percent by number of completed rentals. */
  loyaltyDiscount(completedRentals: number): number {
    if (completedRentals >= 10) return 15;
    if (completedRentals >= 5) return 10;
    if (completedRentals >= 1) return 5;
    return 0;
  }

  /** Deposit: three days of rent, at least 20 EUR, at most 100 EUR. */
  deposit(item: Pick<Item, 'dailyRate'>): number {
    return Math.min(10_000, Math.max(2_000, item.dailyRate * 3));
  }

  quote(
    item: Pick<Item, 'dailyRate'>,
    days: number,
    completedRentals = 0,
  ): Quote {
    if (days < 1) throw new Error('days must be at least 1');
    const gross = item.dailyRate * days;
    const rentalCents = Math.round(
      gross * (1 - this.loyaltyDiscount(completedRentals) / 100),
    );
    const depositCents = this.deposit(item);
    return {
      rentalCents,
      depositCents,
      totalCents: rentalCents + depositCents,
    };
  }
}
