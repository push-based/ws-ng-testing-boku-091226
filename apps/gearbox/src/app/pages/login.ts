import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from '@gearbox/data-access';

@Component({
  selector: 'gb-login-page',
  template: `
    <h1>Welcome to Gearbox</h1>
    <p>
      Sign in to rent gear. Demo accounts: member / member and admin / admin.
    </p>
    <form
      class="login-form"
      (submit)="submit($event, username.value, password.value)"
    >
      <label for="username">Username</label>
      <input
        #username
        id="username"
        name="username"
        type="text"
        autocomplete="username"
      />
      <label for="password">Password</label>
      <input
        #password
        id="password"
        name="password"
        type="password"
        autocomplete="current-password"
      />
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
      <button type="submit" class="btn-primary">Log in</button>
    </form>
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly error = signal('');
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected submit(event: Event, username: string, password: string): void {
    event.preventDefault();
    this.session.login(username, password).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl() || '/catalog'),
      error: () => this.error.set('Invalid username or password.'),
    });
  }
}
