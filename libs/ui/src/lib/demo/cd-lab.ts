import { Component, signal } from '@angular/core';

/** Lab for exercise 04b. Same template, two kinds of state. Not used by the app. */
@Component({
  selector: 'gb-plain-counter',
  template: `<p>{{ count() }}</p>`,
})
export class PlainCounter {
  readonly count = signal(0);

  bump(): void {
    this.count.update((n) => n + 1);
  }
}

@Component({
  selector: 'gb-signal-counter',
  template: `<p>{{ count() }}</p>`,
})
export class SignalCounter {
  readonly count = signal(0);

  bump(): void {
    this.count.update((n) => n + 1);
  }
}
