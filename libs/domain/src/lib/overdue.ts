import { isoDay } from './dates';
import type { Rental } from './types';

/**
 * A rental is overdue once its due day is over.
 * Known bug (exercise 01b): an item due today is shown as overdue. Find out why.
 */
export function isOverdue(
  rental: Pick<Rental, 'dueDate' | 'returnedAt'>,
  now: Date,
): boolean {
  if (rental.returnedAt) return false;
  return isoDay(now) >= rental.dueDate;
}
