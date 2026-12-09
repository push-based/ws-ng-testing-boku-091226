import { inject } from '@angular/core';
import { RedirectCommand, Router, type CanActivateFn } from '@angular/router';
import { Session } from './session';

export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(Session).isLoggedIn()) return true;
  const router = inject(Router);
  return new RedirectCommand(
    router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
  );
};

export const adminGuard: CanActivateFn = (route, state) => {
  const session = inject(Session);
  if (session.isAdmin()) return true;
  const router = inject(Router);
  if (!session.isLoggedIn()) return authGuard(route, state);
  return new RedirectCommand(router.createUrlTree(['/catalog']));
};
