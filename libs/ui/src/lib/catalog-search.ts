import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounceTime } from 'rxjs';

/**
 * Search box for the catalog. Emits `termChange` with the text once the user has paused for 300 ms
 * (exercise 05c: it used to emit on every keystroke, one API request per letter).
 */
@Component({
  selector: 'gb-catalog-search',
  template: `
    <label for="catalog-search">Search gear</label>
    <input
      id="catalog-search"
      type="search"
      autocomplete="off"
      (input)="onInput($event)"
    />
  `,
  styles: `
    :host {
      display: grid;
      gap: 0.25rem;
    }
  `,
})
export class CatalogSearch {
  private readonly typed = new Subject<string>();
  readonly termChange = outputFromObservable(
    this.typed.pipe(debounceTime(300)),
  );

  protected onInput(event: Event): void {
    this.typed.next((event.target as HTMLInputElement).value);
  }
}
