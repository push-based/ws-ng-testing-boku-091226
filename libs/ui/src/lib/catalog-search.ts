import { Component, output } from '@angular/core';

/**
 * Search box for the catalog. Emits `termChange` with the text.
 * Known bug (exercise 05c): every keystroke goes out immediately, so the API gets one request per letter.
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
  readonly termChange = output<string>();

  protected onInput(event: Event): void {
    this.termChange.emit((event.target as HTMLInputElement).value);
  }
}
