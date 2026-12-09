import { Mailer } from './mailer';

export class RentalNotifier {
  constructor(private readonly mailer: Mailer) {}

  /** Mails the member and returns true when the mail was sent. */
  notifyDue(user: string, itemName: string): boolean {
    const reached = this.mailer.send(
      `${user}@example.test`,
      `${itemName} is due today`,
    );
    return reached > 0;
  }
}
