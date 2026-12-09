import { TestBed } from '@angular/core/testing';
import { RentalBasket, type BasketLine } from './rental-basket';

describe('RentalBasket', () => {
  const drill: BasketLine = { itemId: 1, name: 'Drill', days: 2, cents: 2000 };
  const tripod: BasketLine = { itemId: 2, name: 'Tripod', days: 1, cents: 800 };
  let basket: RentalBasket;

  beforeEach(() => {
    localStorage.clear();
    basket = TestBed.inject(RentalBasket);
  });

  it('counts the lines and sums the total', () => {
    basket.add(drill);
    basket.add(tripod);

    expect(basket.count()).toBe(2);
    expect(basket.totalCents()).toBe(2800);
  });

  it('replaces the line when the same item is added again', () => {
    basket.add(drill);
    basket.add({ ...drill, days: 3, cents: 3000 });

    expect(basket.count()).toBe(1);
    expect(basket.totalCents()).toBe(3000);
  });

  it('saves the basket once the effect has run', () => {
    basket.add(drill);
    expect(localStorage.getItem('gearbox.basket')).toBeNull();

    TestBed.tick();

    expect(localStorage.getItem('gearbox.basket')).toBe(JSON.stringify([drill]));
  });
});
