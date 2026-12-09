import { daysBetween } from './dates';
import type { Item, Member } from './types';

export const WEEKLY_CAP_DAYS = 5; // a full week never costs more than 5 days
export const MEMBER_DISCOUNT = 0.1;
export const GRACE_DAYS = 1;
export const LATE_FEE_PER_DAY = 500; // cents

/** Rental price in cents for `from` (inclusive) to `to` (exclusive), minimum one day. */
export function rentalFee(
  item: Pick<Item, 'dailyRate'>,
  from: string,
  to: string,
  options: Partial<Member> = {},
): number {
  const days = Math.max(1, daysBetween(from, to));
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  const weekPrice = WEEKLY_CAP_DAYS * item.dailyRate;
  const base = weeks * weekPrice + Math.min(rest * item.dailyRate, weekPrice);
  return Math.round(options.member ? base * (1 - MEMBER_DISCOUNT) : base);
}

/** Late fee in cents: nothing inside the grace period, then a flat fee per late day. */
export function lateFee(dueDate: string, returnedAt: string): number {
  const late = daysBetween(dueDate, returnedAt) - GRACE_DAYS;
  return late > 0 ? late * LATE_FEE_PER_DAY : 0;
}
