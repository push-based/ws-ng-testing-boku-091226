import { httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ItemsApi } from '@gearbox/data-access';
import type { Item } from '@gearbox/domain';
import { ConfirmDialog, ErrorBanner, Loading, ToastService } from '@gearbox/ui';

@Component({
  selector: 'gb-admin-item-page',
  imports: [ConfirmDialog, ErrorBanner, Loading],
  template: `
    <h1>Edit item</h1>
    @if (item.error()) {
      <gb-error-banner
        message="Could not load this item."
        (retry)="item.reload()"
      />
    } @else if (item.hasValue()) {
      @let it = item.value();
      <form
        (submit)="
          save($event, it.id, name.value, rate.value, description.value)
        "
      >
        <label for="name">Name</label>
        <input #name id="name" type="text" [value]="it.name" />
        <label for="rate">Daily rate (EUR)</label>
        <input
          #rate
          id="rate"
          type="number"
          min="0"
          step="0.01"
          [value]="it.dailyRate / 100"
        />
        <label for="description">Description</label>
        <textarea
          #description
          id="description"
          rows="3"
          [value]="it.description"
        ></textarea>
        <p>
          <button type="submit" class="btn-primary">Save</button>
          <button type="button" (click)="confirmingDelete.set(true)">
            Delete
          </button>
        </p>
      </form>
      @if (confirmingDelete()) {
        <gb-confirm-dialog
          [title]="'Delete ' + it.name + '?'"
          message="This removes the item from the catalog."
          confirmLabel="Delete item"
          (confirmed)="remove(it)"
          (cancelled)="confirmingDelete.set(false)"
        />
      }
    } @else {
      <gb-loading />
    }
  `,
})
export class AdminItemPage {
  readonly id = input.required<string>();
  protected readonly item = httpResource<Item>(() => `/api/items/${this.id()}`);
  protected readonly confirmingDelete = signal(false);

  private readonly api = inject(ItemsApi);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected save(
    event: Event,
    id: number,
    name: string,
    rate: string,
    description: string,
  ): void {
    event.preventDefault();
    this.api
      .update(id, {
        name,
        description,
        dailyRate: Math.round(Number(rate) * 100),
      })
      .subscribe({
        next: () => {
          this.toast.show('Item saved');
          this.item.reload();
        },
        error: () => this.toast.show('Could not save the item'),
      });
  }

  protected remove(item: Item): void {
    this.api.remove(item.id).subscribe(() => {
      this.toast.show(`Deleted ${item.name}`);
      this.router.navigateByUrl('/catalog');
    });
  }
}
