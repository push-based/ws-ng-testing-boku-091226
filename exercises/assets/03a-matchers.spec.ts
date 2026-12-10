// libs/domain/src/lib/matchers.spec.ts
// Exercise 03a. Copy this file to libs/domain/src/lib/matchers.spec.ts. Every assertion here is weak or wrong: rewrite them.
import { PricingService } from './pricing.service';

const service = new PricingService();
const drill = { dailyRate: 1000 };

describe('matchers', () => {
  it('quotes three days of the drill', () => {
    expect(service.quote(drill, 3)).toBe({
      rentalCents: 3000,
      depositCents: 3000,
      totalCents: 6000,
    });
  });

  it('gives a customer with 5 rentals 10 percent off the rent', () => {
    expect(service.quote(drill, 3, 5)).toBeTruthy();
  });

  it('refuses a rental of zero days', () => {
    expect(service.quote(drill, 0)).toThrow();
  });
});
