import { Injectable, computed, effect, signal } from '@angular/core';

export interface BasketLine {
  itemId: number;
  name: string;
  days: number;
  cents: number;
}

const STORAGE_KEY = 'gearbox.basket';

function read(): BasketLine[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

/** Items rented in this browser session. An effect keeps localStorage in sync. */
@Injectable({ providedIn: 'root' })
export class RentalBasket {
  private readonly lines = signal<BasketLine[]>(read());

  readonly all = this.lines.asReadonly();
  readonly count = computed(() => this.lines().length);
  readonly totalCents = computed(() =>
    this.lines().reduce((sum, line) => sum + line.cents, 0),
  );

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.lines()));
      } catch {
        // storage unavailable: the basket still works in memory
      }
    });
  }

  add(line: BasketLine): void {
    this.lines.update((lines) => [
      ...lines.filter((l) => l.itemId !== line.itemId),
      line,
    ]);
  }

  remove(itemId: number): void {
    this.lines.update((lines) => lines.filter((l) => l.itemId !== itemId));
  }

  clear(): void {
    this.lines.set([]);
  }
}
