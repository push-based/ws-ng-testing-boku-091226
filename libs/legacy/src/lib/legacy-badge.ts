import { Component, OnInit, signal } from '@angular/core';

@Component({
  selector: 'gb-legacy-badge',
  template: `<span>{{ label() }}</span>`,
})
export class LegacyBadge implements OnInit {
  protected readonly label = signal('loading');

  ngOnInit(): void {
    setTimeout(() => this.label.set('ready'), 100);
  }
}
