import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Rental } from '@gearbox/domain';
import type { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RentalsApi {
  private readonly http = inject(HttpClient);

  list(): Observable<Rental[]> {
    return this.http.get<Rental[]>('/api/rentals');
  }

  rent(itemId: number, days: number): Observable<Rental> {
    return this.http.post<Rental>('/api/rentals', { itemId, days });
  }

  giveBack(rentalId: number): Observable<Rental> {
    return this.http.post<Rental>(`/api/rentals/${rentalId}/return`, {});
  }
}
