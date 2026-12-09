export type Role = 'admin' | 'member';

export interface User {
  username: string;
  role: Role;
}

export interface ItemQuery {
  q?: string;
  category?: string;
  available?: boolean;
  /** Bump to run the same query again (retry). Not sent to the API. */
  refresh?: number;
}
