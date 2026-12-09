export class Poller {
  private timer: ReturnType<typeof setInterval> | undefined;
  polls = 0;

  start(everyMs: number): void {
    this.timer = setInterval(() => this.polls++, everyMs);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  /** True on weekdays, using the current date. */
  isOpenToday(): boolean {
    const day = new Date().getDay();
    return day !== 0 && day !== 6;
  }
}
