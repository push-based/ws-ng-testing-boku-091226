import baseUrl from './api-url';
import { fetchPrice } from './http-client';

export async function priceFor(itemId: number): Promise<string> {
  const cents = await fetchPrice(`${baseUrl}/items/${itemId}/price`);
  return `${(cents / 100).toFixed(2)} EUR`;
}
