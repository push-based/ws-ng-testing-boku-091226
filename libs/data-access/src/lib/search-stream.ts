import type { Item } from '@gearbox/domain';
import {
  catchError,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  type Observable,
} from 'rxjs';
import type { ItemsApi } from './items-api';
import type { ItemQuery } from './models';

export interface SearchResult {
  items: Item[];
  error: string | null;
}

/**
 * Turns a stream of queries into a stream of results.
 * `switchMap` drops the response of an older query when a newer one is sent,
 * and a failed request becomes an error result instead of ending the stream.
 */
export function searchItems(
  queries$: Observable<ItemQuery>,
  api: Pick<ItemsApi, 'list'>,
): Observable<SearchResult> {
  return queries$.pipe(
    distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
    switchMap((query) =>
      api.list(query).pipe(
        map((items) => ({ items, error: null })),
        catchError(() =>
          of({ items: [], error: 'Could not load the catalog.' }),
        ),
      ),
    ),
  );
}
