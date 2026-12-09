import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatMoney, type Item } from '@gearbox/domain';

@Component({
  selector: 'gb-item-card',
  imports: [RouterLink],
  template: `
    <article class="item-card">
      <h2 class="item-name">
        <a [routerLink]="['/items', item().id]">{{ item().name }}</a>
      </h2>
      <p class="item-meta">{{ item().category }} · {{ price() }} per day</p>
      <p [class]="item().available ? 'available' : 'unavailable'">
        {{ item().available ? 'Available' : 'Out on rent' }}
      </p>
    </article>
  `,
  styles: `
    .item-card {
      border: 1px solid #c8ccd4;
      border-radius: 8px;
      padding: 0.75rem 1rem;
    }
    .item-name {
      margin: 0 0 0.25rem;
      font-size: 1.1rem;
    }
    .item-meta {
      margin: 0;
      color: #4a5160;
    }
    .available {
      color: #0b6b2e;
      margin: 0.25rem 0 0;
    }
    .unavailable {
      color: #8a1c1c;
      margin: 0.25rem 0 0;
    }
  `,
})
export class ItemCard {
  readonly item = input.required<Item>();
  protected price = () => formatMoney(this.item().dailyRate);
}
