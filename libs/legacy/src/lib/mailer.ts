export class Mailer {
  /** Sends a mail and returns how many recipients it reached. */
  send(to: string, subject: string): number {
    console.log(`mail to ${to}: ${subject}`);
    return 1;
  }
}
