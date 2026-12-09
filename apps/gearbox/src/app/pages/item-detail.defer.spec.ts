import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Item } from '@gearbox/domain';
import { ItemDetailPage } from './item-detail';

const drill: Item = {
  id: 7,
  name: 'Drill',
  category: 'tools',
  description: 'Cordless drill',
  dailyRate: 1000,
  available: true,
};

describe('ItemDetailPage reviews (@defer)', () => {
  async function render() {
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ItemDetailPage);
    fixture.componentRef.setInput('id', '7');
    TestBed.tick();
    http.expectOne('/api/items/7').flush(drill);
    await fixture.whenStable();
    const [reviews] = await fixture.getDeferBlocks();
    return { fixture, http, reviews, el: fixture.nativeElement as HTMLElement };
  }

  it('walks through placeholder, loading and complete', async () => {
    const { fixture, http, reviews, el } = await render();
    expect(el.textContent).toContain('Reviews load when you scroll here.');

    await reviews.render(DeferBlockState.Loading);
    expect(el.querySelector('[role=status]')?.textContent).toContain('Loading');

    await reviews.render(DeferBlockState.Complete);
    http
      .expectOne('/api/items/7/reviews')
      .flush([{ id: 1, author: 'Ada', rating: 5, text: 'Solid.' }]);
    await fixture.whenStable();
    expect(el.textContent).toContain('Ada rated it 5 of 5');
  });
});
