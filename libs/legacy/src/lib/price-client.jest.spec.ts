import { priceFor } from './price-client';
import { fetchPrice } from './http-client';

jest.mock('./http-client', () => ({ fetchPrice: jest.fn() }));
jest.mock('./api-url', () => 'https://test.local');

describe('priceFor (Jest)', () => {
  it('formats the price in euros', async () => {
    (fetchPrice as jest.Mock).mockResolvedValue(1250);
    await expect(priceFor(7)).resolves.toBe('12.50 EUR');
    expect(fetchPrice).toHaveBeenCalledWith('https://test.local/items/7/price');
  });
});
