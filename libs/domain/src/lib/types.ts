// Dates are plain ISO strings: `YYYY-MM-DD` for due dates, full ISO for instants.

export interface Item {
  id: number;
  name: string;
  category: string;
  description: string;
  /** Price per day in cents. */
  dailyRate: number;
  available: boolean;
}

export interface Rental {
  id: number;
  itemId: number;
  itemName: string;
  user: string;
  from: string;
  dueDate: string;
  returnedAt: string | null;
}

export interface Review {
  id: number;
  author: string;
  rating: number;
  text: string;
}

export interface Member {
  member: boolean;
}
