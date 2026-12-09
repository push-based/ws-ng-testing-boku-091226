import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import type { Review } from '@gearbox/domain';
import { Loading } from '@gearbox/ui';

@Component({
  selector: 'gb-reviews',
  imports: [Loading],
  template: `
    @if (reviews.error()) {
      <p role="alert">Could not load reviews.</p>
    } @else if (reviews.hasValue()) {
      <ul class="review-list">
        @for (review of reviews.value(); track review.id) {
          <li>
            <strong>{{ review.author }}</strong> rated it {{ review.rating }} of
            5: {{ review.text }}
          </li>
        }
      </ul>
    } @else {
      <gb-loading />
    }
  `,
})
export class Reviews {
  readonly itemId = input.required<number>();
  protected readonly reviews = httpResource<Review[]>(
    () => `/api/items/${this.itemId()}/reviews`,
  );
}
