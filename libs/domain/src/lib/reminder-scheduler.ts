import type { Rental } from './types';

/** Every `intervalMs`, tells `notify` about the open rentals that are due today. */
export class ReminderScheduler {
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly intervalMs: number;
  private readonly listRentals: () => Rental[];
  private readonly notify: (due: Rental[]) => void;

  constructor(
    intervalMs: number,
    listRentals: () => Rental[],
    notify: (due: Rental[]) => void,
  ) {
    this.intervalMs = intervalMs;
    this.listRentals = listRentals;
    this.notify = notify;
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(), this.intervalMs);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private tick(): void {
    const today = new Date().toISOString().slice(0, 10);
    const due = this.listRentals().filter(
      (r) => !r.returnedAt && r.dueDate === today,
    );
    if (due.length > 0) this.notify(due);
  }
}
