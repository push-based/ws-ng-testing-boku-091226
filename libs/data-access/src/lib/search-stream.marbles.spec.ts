import type { Item } from '@gearbox/domain';
import { TestScheduler } from 'rxjs/testing';
import type { ItemQuery } from './models';
import { searchItems } from './search-stream';

const item = (id: number, name: string): Item => ({
  id,
  name,
  category: 'tools',
  description: '',
  dailyRate: 1000,
  available: true,
});
const dri = [item(1, 'Drift boat'), item(2, 'Drill')];
const drill = [item(2, 'Drill')];

describe('searchItems (marbles)', () => {
  let scheduler: TestScheduler;

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) =>
      expect(actual).toEqual(expected),
    );
  });

  it('discards the slow response of an older query', () => {
    scheduler.run(({ hot, cold, expectObservable }) => {
      const queries$ = hot<ItemQuery>('a-b', {
        a: { q: 'dri' },
        b: { q: 'drill' },
      });
      const api = {
        list: (query: ItemQuery) =>
          query.q === 'dri'
            ? cold('------r|', { r: dri })
            : cold('-r|', { r: drill }),
      };

      expectObservable(searchItems(queries$, api)).toBe('---r', {
        r: { items: drill, error: null },
      });
    });
  });
});
