import { Component, input, output } from '@angular/core';

@Component({
  selector: 'gb-error-banner',
  template: `
    <div class="banner" role="alert">
      <span>{{ message() }}</span>
      <button type="button" (click)="retry.emit()">Try again</button>
    </div>
  `,
  styles: `
    .banner {
      background: #fde8e8;
      color: #8a1c1c;
      padding: 0.6rem 1rem;
      border-radius: 6px;
      display: flex;
      gap: 1rem;
      align-items: center;
    }
  `,
})
export class ErrorBanner {
  readonly message = input('Something went wrong.');
  readonly retry = output<void>();
}

@Component({
  selector: 'gb-empty-state',
  template: `<p class="empty">{{ message() }}</p>`,
  styles: `
    .empty {
      color: #4a5160;
      font-style: italic;
    }
  `,
})
export class EmptyState {
  readonly message = input.required<string>();
}

@Component({
  selector: 'gb-loading',
  template: `<p role="status">Loading…</p>`,
})
export class Loading {}
