import { ItemLoader } from './item-loader';

describe('ItemLoader (Jasmine)', () => {
  it('delivers all items to the callback', (done) => {
    new ItemLoader().load((items) => {
      expect(items.length).toBe(99);
      done();
    });
  });
});
