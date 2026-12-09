// exercises/assets/03a-matchers.spec.ts
// Exercise 03a. Copy this file to libs/domain/src/lib/matchers.poll.spec.ts, vote on all six, then run it.
import { PricingService } from './pricing.service';

class Rental {
  constructor(public id: number) {}
}

const rental = { id: 1, status: 'open', user: 'member' };

describe('matcher poll', () => {
  it('1 toBe on two equal objects', () => {
    expect({ id: 1 }).toBe({ id: 1 });
  });

  it('2 toEqual with an undefined property', () => {
    expect({ id: 1, note: undefined }).toEqual({ id: 1 });
  });

  it('3 toStrictEqual with an undefined property', () => {
    expect({ id: 1, note: undefined }).toStrictEqual({ id: 1 });
  });

  it('4 toEqual on a class instance and a plain object', () => {
    expect(new Rental(1)).toEqual({ id: 1 });
  });

  it('5 toMatchObject with a subset', () => {
    expect(rental).toMatchObject({ status: 'open' });
  });

  it('6 toThrow with an empty string', () => {
    expect(() => new PricingService().quote({ dailyRate: 1000 }, 0)).toThrow(
      '',
    );
  });
});
