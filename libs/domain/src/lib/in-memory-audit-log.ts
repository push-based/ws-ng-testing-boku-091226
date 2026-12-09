import type { AuditLog } from './checkout.service';

/** Provided fake for exercise 03b: a real implementation that keeps entries in an array. */
export class InMemoryAuditLog implements AuditLog {
  readonly entries: { event: string; details: Record<string, unknown> }[] = [];

  record(event: string, details: Record<string, unknown>): void {
    this.entries.push({ event, details });
  }

  has(event: string): boolean {
    return this.entries.some((e) => e.event === event);
  }
}
