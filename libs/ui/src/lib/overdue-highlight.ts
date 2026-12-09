import { Directive, input } from '@angular/core';

/** `<li [gbOverdueHighlight]="overdue">` marks the host with a class, a data attribute and a border. */
@Directive({
  selector: '[gbOverdueHighlight]',
  host: {
    '[class.overdue]': 'overdue()',
    '[attr.data-overdue]': 'overdue() ? "true" : null',
    '[style.border-left]': 'overdue() ? "4px solid #c0392b" : null',
  },
})
export class OverdueHighlight {
  readonly overdue = input(false, { alias: 'gbOverdueHighlight' });
}
