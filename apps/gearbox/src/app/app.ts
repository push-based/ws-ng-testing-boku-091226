import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { RentalBasket, Session } from '@gearbox/data-access';
import { ToastHost } from '@gearbox/ui';

@Component({
  imports: [RouterLink, RouterOutlet, ToastHost],
  selector: 'gb-root',
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/catalog">Gearbox</a>
      <nav aria-label="Main">
        <a routerLink="/catalog">Catalog</a>
        <a routerLink="/rentals">My rentals</a>
      </nav>
      <div class="session">
        @if (session.user(); as user) {
          <span>Signed in as {{ user.username }}</span>
          <span>Rented this session: {{ basket.count() }}</span>
          <button type="button" (click)="logout()">Log out</button>
        } @else {
          <a routerLink="/login">Log in</a>
        }
      </div>
    </header>
    <main>
      <router-outlet />
    </main>
    <gb-toast-host />
  `,
})
export class App {
  protected readonly session = inject(Session);
  protected readonly basket = inject(RentalBasket);
  private readonly router = inject(Router);

  protected logout(): void {
    this.session.logout();
    this.basket.clear();
    this.router.navigateByUrl('/login');
  }
}
