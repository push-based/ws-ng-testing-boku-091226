import { Component, input, output } from '@angular/core';

@Component({
  selector: 'gb-confirm-dialog',
  template: `
    <div
      class="dialog"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
    >
      <h2 id="confirm-title">{{ title() }}</h2>
      <p id="confirm-message">{{ message() }}</p>
      <button type="button" (click)="confirmed.emit()">
        {{ confirmLabel() }}
      </button>
      <button type="button" (click)="cancelled.emit()">Cancel</button>
    </div>
  `,
  styles: `
    .dialog {
      border: 2px solid #1d2330;
      border-radius: 8px;
      padding: 1rem;
      background: #fff;
      max-width: 24rem;
    }
    h2 {
      margin-top: 0;
      font-size: 1.2rem;
    }
  `,
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly confirmLabel = input('Confirm');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
