import { TestBed } from '@angular/core/testing';
import {
  RedirectCommand,
  Router,
  provideRouter,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import { adminGuard } from './guards';
import { Session } from './session';

describe('adminGuard', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/admin/items/7' } as RouterStateSnapshot;

  function runGuard(session: { isAdmin: boolean; isLoggedIn: boolean }) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: Session,
          useValue: {
            isAdmin: () => session.isAdmin,
            isLoggedIn: () => session.isLoggedIn,
          },
        },
      ],
    });
    return TestBed.runInInjectionContext(() => adminGuard(route, state));
  }

  function redirectUrl(result: unknown): string {
    expect(result).toBeInstanceOf(RedirectCommand);
    const { redirectTo } = result as RedirectCommand;
    return TestBed.inject(Router).serializeUrl(redirectTo);
  }

  it('lets an admin through', () => {
    expect(runGuard({ isAdmin: true, isLoggedIn: true })).toBe(true);
  });

  it('sends a signed-in member to the catalog', () => {
    const result = runGuard({ isAdmin: false, isLoggedIn: true });

    expect(redirectUrl(result)).toBe('/catalog');
  });

  it('sends a visitor to the login page and remembers the target', () => {
    const result = runGuard({ isAdmin: false, isLoggedIn: false });

    expect(redirectUrl(result)).toBe('/login?returnUrl=%2Fadmin%2Fitems%2F7');
  });
});
