import { Component, computed, input, model, output } from '@angular/core';
import { formatMoney, type Item } from '@gearbox/domain';

export interface RentRequest {
  itemId: number;
  days: number;
}

@Component({
  selector: 'gb-rent-dialog',
  template: `
    <form (submit)="submit($event)" aria-labelledby="rent-heading">
      <h2 id="rent-heading">Rent {{ item().name }}</h2>
      @if (!item().available) {
        <p role="status">This item is out on rent right now.</p>
      }
      <label for="rent-days">Days</label>
      <input
        id="rent-days"
        type="number"
        min="1"
        max="30"
        [value]="days()"
        (input)="setDays($event)"
      />
      <p>Price: {{ total() }}</p>
      <button type="submit" [disabled]="!item().available">Rent</button>
    </form>
  `,
  styles: `
    form {
      display: grid;
      gap: 0.5rem;
      max-width: 20rem;
    }
    h2 {
      margin: 0;
      font-size: 1.2rem;
    }
  `,
})
export class RentDialog {
  readonly item = input.required<Item>();
  readonly days = model(1);
  readonly rent = output<RentRequest>();

  protected readonly total = computed(() =>
    formatMoney(this.item().dailyRate * this.days()),
  );

  protected setDays(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.days.set(Number.isInteger(value) && value >= 1 ? value : 1);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.item().available)
      this.rent.emit({ itemId: this.item().id, days: this.days() });
  }
}
