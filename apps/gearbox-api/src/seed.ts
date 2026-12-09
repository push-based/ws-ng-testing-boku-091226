// Seed data for the in-memory API. Dates are relative to "today" (UTC) so the
// "due today" and "overdue" rentals stay correct whenever the server starts.

export type Role = 'admin' | 'member';
export interface User {
  username: string;
  password: string;
  role: Role;
}
export interface Item {
  id: number;
  name: string;
  category: string;
  description: string;
  dailyRate: number; // cents
  available: boolean;
}
export interface Review {
  id: number;
  author: string;
  rating: number;
  text: string;
}
export interface Rental {
  id: number;
  itemId: number;
  itemName: string;
  user: string;
  from: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  returnedAt: string | null;
}

export const users: User[] = [
  { username: 'admin', password: 'admin', role: 'admin' },
  { username: 'member', password: 'member', role: 'member' },
];

const catalog: Record<string, [string, number][]> = {
  camera: [
    ['Mirrorless body', 4500],
    ['35mm prime lens', 1500],
    ['Telephoto zoom', 2500],
    ['Action cam', 1800],
    ['Tripod', 800],
    ['Gimbal', 2200],
    ['Film camera', 2000],
    ['Drone', 5500],
  ],
  audio: [
    ['Shotgun microphone', 1600],
    ['Lavalier set', 1400],
    ['Field recorder', 1900],
    ['Studio headphones', 700],
    ['PA speaker', 3000],
    ['Audio interface', 1200],
    ['Boom pole', 600],
    ['Mixer', 2400],
  ],
  lighting: [
    ['LED panel', 1700],
    ['Softbox kit', 1500],
    ['Ring light', 900],
    ['Light stand', 400],
    ['Reflector 5-in-1', 500],
    ['Strobe head', 2600],
    ['Fresnel spot', 2100],
    ['Battery pack', 1000],
  ],
  camping: [
    ['Two-person tent', 1800],
    ['Sleeping bag', 700],
    ['Camp stove', 600],
    ['Hiking backpack', 900],
    ['Water filter', 400],
    ['Headlamp', 300],
    ['Folding table', 500],
    ['Cooler box', 800],
  ],
  tools: [
    ['Cordless drill', 1200],
    ['Circular saw', 1800],
    ['Pressure washer', 2500],
    ['Ladder 3 m', 900],
    ['Wet vacuum', 1100],
    ['Tile cutter', 2000],
    ['Angle grinder', 1300],
    ['Laser level', 1000],
  ],
};

export function seedItems(): Item[] {
  let id = 0;
  return Object.entries(catalog).flatMap(([category, entries]) =>
    entries.map(([name, dailyRate]) => ({
      id: ++id,
      name,
      category,
      description: `${name} for rent. Pick-up and return at the Gearbox desk.`,
      dailyRate,
      available: true,
    })),
  );
}

export function seedReviews(itemId: number): Review[] {
  const authors = ['Ada', 'Linus', 'Grace', 'Alan'];
  return [0, 1, 2].map((n) => ({
    id: itemId * 10 + n,
    author: authors[(itemId + n) % authors.length],
    rating: 3 + ((itemId + n) % 3),
    text: [
      'Worked as expected.',
      'Arrived clean and charged.',
      'Would rent again.',
    ][n],
  }));
}

export function isoDay(offsetDays: number, now = new Date()): string {
  const d = new Date(now.getTime() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

// Member has three open rentals: overdue (item 1), due today (item 2),
// due later (item 3). Admin has one more (item 9). Item 4 has a returned rental.
export function seedRentals(items: Item[]): Rental[] {
  const name = (id: number) => items.find((i) => i.id === id)!.name;
  const rows: [number, string, number, number, string | null][] = [
    [1, 'member', -5, -2, null],
    [2, 'member', -3, 0, null],
    [3, 'member', -1, 6, null],
    [9, 'admin', -2, 5, null],
    [4, 'member', -10, -7, isoDay(-8)],
  ];
  return rows.map(([itemId, user, from, due, returnedAt], i) => ({
    id: i + 1,
    itemId,
    itemName: name(itemId),
    user,
    from: isoDay(from),
    dueDate: isoDay(due),
    returnedAt,
  }));
}
