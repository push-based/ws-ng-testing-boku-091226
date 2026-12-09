import baseUrl from './api-url';
import { fetchPrice } from './http-client';

export interface PriceDeps {
  baseUrl: string;
  fetchPrice: (url: string) => Promise<number>;
}

const defaults: PriceDeps = { baseUrl, fetchPrice };

export async function priceFor(
  itemId: number,
  deps: PriceDeps = defaults,
): Promise<string> {
  const cents = await deps.fetchPrice(`${deps.baseUrl}/items/${itemId}/price`);
  return `${(cents / 100).toFixed(2)} EUR`;
}
