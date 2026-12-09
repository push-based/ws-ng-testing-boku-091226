import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ItemsApi, searchItems } from '@gearbox/data-access';
import {
  CatalogSearch,
  EmptyState,
  ErrorBanner,
  ItemCard,
  Loading,
} from '@gearbox/ui';

const CATEGORIES = ['camera', 'audio', 'lighting', 'camping', 'tools'];

@Component({
  selector: 'gb-catalog-page',
  imports: [CatalogSearch, ItemCard, ErrorBanner, EmptyState, Loading],
  template: `
    <h1>Catalog</h1>
    <div class="filters">
      <gb-catalog-search class="search-box" (termChange)="term.set($event)" />
      <div>
        <label for="category">Category</label>
        <select
          id="category"
          (change)="category.set($any($event.target).value)"
        >
          <option value="">All categories</option>
          @for (name of categories; track name) {
            <option [value]="name">{{ name }}</option>
          }
        </select>
      </div>
      <label class="check"
        ><input
          type="checkbox"
          (change)="onlyAvailable.set($any($event.target).checked)"
        />
        Available only</label
      >
    </div>

    @if (result(); as r) {
      @if (r.error) {
        <gb-error-banner
          [message]="r.error"
          (retry)="refresh.update((n) => n + 1)"
        />
      } @else if (r.items.length === 0) {
        <gb-empty-state message="No gear matches your search." />
      } @else {
        <ul class="catalog-list">
          @for (item of r.items; track item.id) {
            <li><gb-item-card [item]="item" /></li>
          }
        </ul>
      }
    } @else {
      <gb-loading />
    }
  `,
})
export class CatalogPage {
  protected readonly categories = CATEGORIES;
  protected readonly term = signal('');
  protected readonly category = signal('');
  protected readonly onlyAvailable = signal(false);
  protected readonly refresh = signal(0);

  private readonly query = computed(() => ({
    q: this.term(),
    category: this.category(),
    available: this.onlyAvailable(),
    refresh: this.refresh(),
  }));

  protected readonly result = toSignal(
    searchItems(toObservable(this.query), inject(ItemsApi)),
    { initialValue: null },
  );
}
