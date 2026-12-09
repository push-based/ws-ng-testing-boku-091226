import { httpResource } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RentalsApi } from '@gearbox/data-access';
import { isOverdue, type Rental } from '@gearbox/domain';
import {
  ConfirmDialog,
  DueBadge,
  EmptyState,
  ErrorBanner,
  Loading,
  OverdueHighlight,
  ToastService,
} from '@gearbox/ui';

/**
 * Return flow: confirm, hide the row, show an "Undo" toast. The API call is sent when the toast
 * expires (5 s) or when the page is left, unless the user clicked Undo.
 */
@Component({
  selector: 'gb-rentals-page',
  imports: [
    ConfirmDialog,
    DueBadge,
    EmptyState,
    ErrorBanner,
    Loading,
    OverdueHighlight,
  ],
  template: `
    <h1>My rentals</h1>
    @if (rentals.error()) {
      <gb-error-banner
        message="Could not load your rentals."
        (retry)="rentals.reload()"
      />
    } @else if (rentals.hasValue()) {
      @if (open().length === 0) {
        <gb-empty-state message="Nothing rented right now." />
      } @else {
        <ul class="rental-list">
          @for (rental of open(); track rental.id) {
            <li [gbOverdueHighlight]="overdue(rental)">
              <span class="rental-name">{{ rental.itemName }}</span>
              <gb-due-badge [rental]="rental" />
              <button
                type="button"
                [attr.aria-label]="'Return ' + rental.itemName"
                (click)="confirming.set(rental)"
              >
                Return
              </button>
            </li>
          }
        </ul>
      }
    } @else {
      <gb-loading />
    }

    @if (confirming(); as rental) {
      <gb-confirm-dialog
        [title]="'Return ' + rental.itemName + '?'"
        message="You can undo this for a few seconds."
        confirmLabel="Return item"
        (confirmed)="confirmReturn(rental)"
        (cancelled)="confirming.set(null)"
      />
    }
  `,
})
export class RentalsPage {
  protected readonly rentals = httpResource<Rental[]>(() => '/api/rentals');
  protected readonly confirming = signal<Rental | null>(null);

  private readonly api = inject(RentalsApi);
  private readonly toast = inject(ToastService);
  private readonly returned = signal<Record<number, 'pending' | 'done'>>({});

  protected readonly open = computed(() =>
    (this.rentals.value() ?? []).filter(
      (r) => !r.returnedAt && !(r.id in this.returned()),
    ),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const [id, state] of Object.entries(this.returned()))
        if (state === 'pending') this.commit(Number(id));
    });
  }

  protected overdue(rental: Rental): boolean {
    return isOverdue(rental, new Date());
  }

  protected confirmReturn(rental: Rental): void {
    this.confirming.set(null);
    this.returned.update((r) => ({ ...r, [rental.id]: 'pending' }));
    this.toast.show(`Returned ${rental.itemName}`, {
      actionLabel: 'Undo',
      onAction: () =>
        this.returned.update(({ [rental.id]: _, ...rest }) => rest),
      onExpire: () => this.commit(rental.id),
    });
  }

  private commit(id: number): void {
    if (this.returned()[id] !== 'pending') return;
    this.returned.update((r) => ({ ...r, [id]: 'done' }));
    this.api.giveBack(id).subscribe({
      next: () => this.rentals.reload(),
      error: () => {
        this.returned.update(({ [id]: _, ...rest }) => rest);
        this.toast.show('Could not return the item. Please try again.');
      },
    });
  }
}
