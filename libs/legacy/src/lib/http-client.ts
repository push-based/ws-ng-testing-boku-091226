export async function fetchPrice(url: string): Promise<number> {
  const response = await fetch(url);
  return (await response.json()).cents;
}
