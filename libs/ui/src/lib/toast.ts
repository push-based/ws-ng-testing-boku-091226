import { Component, Injectable, inject, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const TOAST_DURATION_MS = 5000;

/** Shows a message for 5 seconds. With an action (for example Undo), the toast can be acted on until then. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  show(
    message: string,
    options: {
      actionLabel?: string;
      onAction?: () => void;
      onExpire?: () => void;
    } = {},
  ): void {
    const toast: Toast = {
      id: this.nextId++,
      message,
      actionLabel: options.actionLabel,
      onAction: options.onAction,
    };
    this.toasts.update((list) => [...list, toast]);
    setTimeout(() => {
      if (this.dismiss(toast.id)) options.onExpire?.();
    }, TOAST_DURATION_MS);
  }

  act(toast: Toast): void {
    if (this.dismiss(toast.id)) toast.onAction?.();
  }

  /** Returns true when the toast was still showing. */
  dismiss(id: number): boolean {
    const showing = this.toasts().some((t) => t.id === id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
    return showing;
  }
}

@Component({
  selector: 'gb-toast-host',
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast">
          <span>{{ toast.message }}</span>
          @if (toast.actionLabel) {
            <button type="button" (click)="service.act(toast)">
              {{ toast.actionLabel }}
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      bottom: 1rem;
      left: 1rem;
      display: grid;
      gap: 0.5rem;
    }
    .toast {
      background: #1d2330;
      color: #fff;
      padding: 0.6rem 1rem;
      border-radius: 6px;
      display: flex;
      gap: 1rem;
      align-items: center;
    }
  `,
})
export class ToastHost {
  protected readonly service = inject(ToastService);
}
