import { PricingService } from './pricing.service';

describe('PricingService (boundaries)', () => {
  const service = new PricingService();

  test.for([
    [0, 0],
    [1, 5],
    [4, 5],
    [5, 10],
    [9, 10],
    [10, 15],
  ])('loyaltyDiscount(%i) is %i percent', ([rentals, percent]) => {
    expect(service.loyaltyDiscount(rentals)).toBe(percent);
  });

  it('quotes a one-day rental', () => {
    expect(service.quote({ dailyRate: 1000 }, 1).rentalCents).toBe(1000);
  });

  it('applies the discount as a percentage of the rental', () => {
    expect(service.quote({ dailyRate: 1000 }, 3, 5).rentalCents).toBe(2700);
  });

  it('says why a quote for zero days is rejected', () => {
    expect(() => service.quote({ dailyRate: 1000 }, 0)).toThrow(
      'days must be at least 1',
    );
  });
});
