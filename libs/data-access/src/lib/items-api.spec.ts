import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ItemsApi } from './items-api';

describe('ItemsApi', () => {
  let http: HttpTestingController;
  let api: ItemsApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ItemsApi);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads one item', async () => {
    const item = firstValueFrom(api.get(7)); // subscribing sends the request

    http.expectOne('/api/items/7').flush({ id: 7, name: 'Drill' });

    expect(await item).toEqual({ id: 7, name: 'Drill' });
  });

  it('rejects with the status when the server fails', async () => {
    const item = firstValueFrom(api.get(7));

    http
      .expectOne('/api/items/7')
      .flush('boom', { status: 500, statusText: 'Server Error' });

    await expect(item).rejects.toMatchObject({ status: 500 });
  });
});
