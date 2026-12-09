import { inputBinding, outputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Item } from '@gearbox/domain';
import { RentDialog, type RentRequest } from './rent-dialog';

const drill: Item = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

async function render(item: Item, rent = vi.fn<(r: RentRequest) => void>()) {
  const fixture = TestBed.createComponent(RentDialog, {
    bindings: [inputBinding('item', signal(item)), outputBinding('rent', rent)],
  });
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, rent };
}

describe('RentDialog', () => {
  it('shows the name of the item', async () => {
    const { el } = await render(drill);

    expect(el.querySelector('h2')?.textContent).toContain('Rent Drill');
  });

  it('disables Rent and explains why when the item is out on rent', async () => {
    const { el } = await render({ ...drill, available: false });

    expect(el.querySelector('button[type=submit]')).toHaveProperty(
      'disabled',
      true,
    );
    expect(el.querySelector('[role=status]')?.textContent).toContain(
      'out on rent',
    );
  });

  it('emits the rent request once on submit', async () => {
    const { el, rent } = await render(drill);

    el.querySelector<HTMLButtonElement>('button[type=submit]')?.click();

    expect(rent).toHaveBeenCalledExactlyOnceWith({ itemId: 7, days: 1 });
  });
});
