import { httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  ItemsApi,
  RentalBasket,
  RentalsApi,
  Session,
} from '@gearbox/data-access';
import { formatMoney, type Item } from '@gearbox/domain';
import {
  ConfirmDialog,
  ErrorBanner,
  Loading,
  RentDialog,
  ToastService,
  type RentRequest,
} from '@gearbox/ui';
import { Reviews } from './reviews';

@Component({
  selector: 'gb-item-detail-page',
  imports: [
    RouterLink,
    RentDialog,
    ConfirmDialog,
    ErrorBanner,
    Loading,
    Reviews,
  ],
  template: `
    @if (item.error()) {
      <h1>Item not found</h1>
      <gb-error-banner
        message="Could not load this item."
        (retry)="item.reload()"
      />
    } @else if (item.hasValue()) {
      @let it = item.value();
      <h1>{{ it.name }}</h1>
      <p>{{ it.description }}</p>
      <p>{{ it.category }} · {{ price(it) }} per day</p>

      <gb-rent-dialog [item]="it" (rent)="rent($event, it)" />
      @if (rentError()) {
        <p role="alert">{{ rentError() }}</p>
      }

      @if (session.isAdmin()) {
        <p>
          <a [routerLink]="['/admin/items', it.id]">Edit item</a>
          <button type="button" (click)="confirmingDelete.set(true)">
            Delete item
          </button>
        </p>
      }
      @if (confirmingDelete()) {
        <gb-confirm-dialog
          [title]="'Delete ' + it.name + '?'"
          message="This removes the item from the catalog."
          confirmLabel="Delete item"
          (confirmed)="remove(it)"
          (cancelled)="confirmingDelete.set(false)"
        />
      }

      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">Reviews</h2>
        @defer (on viewport) {
          <gb-reviews [itemId]="it.id" />
        } @placeholder {
          <p>Reviews load when you scroll here.</p>
        } @loading {
          <gb-loading />
        }
      </section>
    } @else {
      <gb-loading />
    }
  `,
})
export class ItemDetailPage {
  readonly id = input.required<string>();
  protected readonly item = httpResource<Item>(() => `/api/items/${this.id()}`);
  protected readonly rentError = signal('');
  protected readonly confirmingDelete = signal(false);

  protected readonly session = inject(Session);
  private readonly rentals = inject(RentalsApi);
  private readonly items = inject(ItemsApi);
  private readonly basket = inject(RentalBasket);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected price(item: Item): string {
    return formatMoney(item.dailyRate);
  }

  protected rent(request: RentRequest, item: Item): void {
    this.rentError.set('');
    this.rentals.rent(request.itemId, request.days).subscribe({
      next: () => {
        this.basket.add({
          itemId: item.id,
          name: item.name,
          days: request.days,
          cents: item.dailyRate * request.days,
        });
        this.toast.show(`Rented ${item.name} for ${request.days} day(s)`);
        this.router.navigateByUrl('/rentals');
      },
      error: (e) =>
        this.rentError.set(
          e.status === 409
            ? 'Someone else just rented this item.'
            : 'Could not rent this item.',
        ),
    });
  }

  protected remove(item: Item): void {
    this.items.remove(item.id).subscribe(() => {
      this.toast.show(`Deleted ${item.name}`);
      this.router.navigateByUrl('/catalog');
    });
  }
}
