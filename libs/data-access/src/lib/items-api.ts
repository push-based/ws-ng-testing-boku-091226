import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Item, Review } from '@gearbox/domain';
import type { Observable } from 'rxjs';
import type { ItemQuery } from './models';

@Injectable({ providedIn: 'root' })
export class ItemsApi {
  private readonly http = inject(HttpClient);

  list(query: ItemQuery = {}): Observable<Item[]> {
    let params = new HttpParams();
    if (query.q) params = params.set('q', query.q);
    if (query.category) params = params.set('category', query.category);
    if (query.available) params = params.set('available', 'true');
    return this.http.get<Item[]>('/api/items', { params });
  }

  get(id: number): Observable<Item> {
    return this.http.get<Item>(`/api/items/${id}`);
  }

  reviews(id: number): Observable<Review[]> {
    return this.http.get<Review[]>(`/api/items/${id}/reviews`);
  }

  update(id: number, changes: Partial<Item>): Observable<Item> {
    return this.http.put<Item>(`/api/items/${id}`, changes);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/items/${id}`);
  }
}
