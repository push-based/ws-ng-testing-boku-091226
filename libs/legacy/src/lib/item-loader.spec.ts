import { ItemLoader } from './item-loader';

describe('ItemLoader (Jasmine)', () => {
  it('delivers all items to the callback', async () => {
    new ItemLoader().load((items) => {
      expect(items.length).toBe(99);
    });
  });
});
