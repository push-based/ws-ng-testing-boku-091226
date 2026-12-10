import {
  Component,
  computed,
  input,
} from '@angular/core';
import { formatDueLabel, isOverdue, type Rental } from '@gearbox/domain';

/** Shows "Due today", "Overdue by 2 days", ... for a rental. */
@Component({
  selector: 'gb-due-badge',
  template: `<span class="badge" [class.badge-overdue]="overdue()">{{
    label()
  }}</span>`,
  styles: `
    .badge {
      display: inline-block;
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      background: #e6f0ff;
      color: #12408a;
      font-size: 0.85rem;
    }
    .badge-overdue {
      background: #fde8e8;
      color: #8a1c1c;
    }
  `,
})
export class DueBadge {
  readonly rental = input.required<Pick<Rental, 'dueDate' | 'returnedAt'>>();
  protected readonly overdue = computed(() =>
    isOverdue(this.rental(), new Date()),
  );
  protected readonly label = computed(() =>
    this.rental().returnedAt
      ? 'Returned'
      : formatDueLabel(this.rental().dueDate),
  );
}
