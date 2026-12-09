import { ItemLoader } from './item-loader';

describe('ItemLoader (Jasmine)', () => {
  it('delivers all items to the callback', async () => {
    const items = await new Promise<string[]>((resolve) =>
      new ItemLoader().load(resolve),
    );

    expect(items.length).toBe(3);
  });
});
