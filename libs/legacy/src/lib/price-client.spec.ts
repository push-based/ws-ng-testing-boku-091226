import { priceFor } from './price-client';

describe('priceFor', () => {
  it('formats the price in euros', async () => {
    const fetchPrice = vi.fn().mockResolvedValue(1250);
    const deps = { baseUrl: 'https://test.local', fetchPrice };

    await expect(priceFor(7, deps)).resolves.toBe('12.50 EUR');
    expect(fetchPrice).toHaveBeenCalledWith('https://test.local/items/7/price');
  });
});
