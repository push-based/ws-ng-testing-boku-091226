import { today } from './clock';
import { daysBetween } from './dates';

export function formatDueLabel(dueDate: string): string {
  const days = daysBetween(today(), dueDate);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days > 1) return `Due in ${days} days`;
  return days === -1 ? 'Overdue by 1 day' : `Overdue by ${-days} days`;
}
