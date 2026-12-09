import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ItemDetailPage } from './item-detail';

const drill = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

describe('ItemDetail httpResource', () => {
  let http: HttpTestingController;

  function render() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ItemDetailPage);
    fixture.componentRef.setInput('id', '7');
    TestBed.tick(); // the resource sends its request now
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    http.verify();
  });

  it('shows loading until the item arrives', () => {
    const { el } = render();
    const request = http.expectOne('/api/items/7');

    expect(el.querySelector('[role=status]')?.textContent).toContain('Loading');
    request.flush(drill);
  });

  it('shows an error banner when the request fails', async () => {
    const { fixture, el } = render();

    http
      .expectOne('/api/items/7')
      .flush('boom', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(el.querySelector('[role=alert]')?.textContent).toContain(
      'Could not load this item.',
    );
  });

  it('shows the item name on success', async () => {
    const { fixture, el } = render();

    http.expectOne('/api/items/7').flush(drill);
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toBe('Drill');
  });
});
