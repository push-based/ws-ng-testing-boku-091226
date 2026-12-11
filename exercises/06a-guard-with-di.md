<!-- exercise-nav-top -->
[« 05c Debounced search](05c-debounced-search.md) · [Index](README.md) · [06b `ItemsApi` HTTP »](06b-items-api-http.md)

# Exercise: Guard with DI

Code that calls `inject()` can be tested without a component: replace the dependency in the injector and run the function inside an injection context. We're going to test `adminGuard` that way, with a replaced `Session` service.

## Goal

Code that uses dependency injection needs no component to be tested. The injector alone is enough, and you'll know how to use it.

## 1. Call the guard

Open `libs/data-access/src/lib/guards.ts`. `adminGuard` injects two things, `Session` and `Router`, and has three outcomes:

| Who | Result |
| --- | --- |
| an admin | `true` |
| a signed-in member | a redirect to `/catalog` |
| a visitor | a redirect to `/login` with the return URL |

The guard has no spec yet. Create the new file `libs/data-access/src/lib/guards.spec.ts` and paste this start. It calls the guard like a plain function:

```ts
// libs/data-access/src/lib/guards.spec.ts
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
  // The guard ignores its first argument and reads state.url, so two small objects are enough.
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/admin/items/7' } as RouterStateSnapshot;

  function runGuard(session: { isAdmin: boolean; isLoggedIn: boolean }) {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    return adminGuard(route, state);
  }

  // Turns the redirect a guard returns into a URL string we can compare.
  function redirectUrl(result: unknown): string {
    expect(result).toBeInstanceOf(RedirectCommand);
    const { redirectTo } = result as RedirectCommand;
    return TestBed.inject(Router).serializeUrl(redirectTo);
  }

  it('lets an admin through', () => {
    expect(runGuard({ isAdmin: true, isLoggedIn: true })).toBe(true);
  });
});
```

Run it and read the error.

Checkpoint: `npx nx test data-access --filter=adminGuard` → `1 failed`, with `NG0203` and `function must be called from an injection context`.

The guard calls `inject()`, and `inject()` only works while Angular is creating something from an injector. A plain function call has no injector behind it.

## 2. An admin passes

Fix `runGuard` in two places:

1. Give the call an injector: `return TestBed.runInInjectionContext(() => adminGuard(route, state));`.
2. Replace `Session`. The real one calls `HttpClient` and reads `localStorage`, and the guard only asks it two questions: `isAdmin()` and `isLoggedIn()`. Add a provider for `Session` with `useValue` and an object whose `isAdmin()` and `isLoggedIn()` return the two answers from the `session` parameter.

<details>
  <summary>Solution: runGuard</summary>

```ts
// libs/data-access/src/lib/guards.spec.ts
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
```

</details>

Checkpoint: `npx nx test data-access --filter=adminGuard` → `1 passed`.

## 3. A member is redirected

The guard on the slides returns a `UrlTree`. This guard wraps its `UrlTree` in a `RedirectCommand`, the newer return type for a redirect. The `redirectUrl` helper in the start file turns it into a URL string.

Write the test for a signed-in member: `redirectUrl(runGuard({ isAdmin: false, isLoggedIn: true }))` must be `/catalog`.

<details>
  <summary>Solution: the member test</summary>

```ts
// libs/data-access/src/lib/guards.spec.ts
it('sends a signed-in member to the catalog', () => {
  expect(redirectUrl(runGuard({ isAdmin: false, isLoggedIn: true }))).toBe('/catalog');
});
```

</details>

Checkpoint: `npx nx test data-access --filter=adminGuard` → `2 passed`.

## 4. Break it

In `guards.ts`, inside `adminGuard`, change `session.isAdmin()` to `session.isLoggedIn()`. Now every signed-in user gets in. Run the tests, then undo the change.

Checkpoint: `npx nx test data-access --filter=adminGuard`: with the break → `1 failed | 1 passed` (`expected true to be an instance of RedirectCommand`); restored → `2 passed`.

## 5. BONUS: the visitor

> [!NOTE]
> Optional. For when you finish early.

Test the third outcome with `runGuard({ isAdmin: false, isLoggedIn: false })`: a visitor is sent to the login page, and the URL they wanted (`/admin/items/7`) travels along as `returnUrl`.

<details>
  <summary>Solution: the visitor test</summary>

```ts
// libs/data-access/src/lib/guards.spec.ts
it('sends a visitor to the login page and remembers the target', () => {
  const result = runGuard({ isAdmin: false, isLoggedIn: false });

  expect(redirectUrl(result)).toBe('/login?returnUrl=%2Fadmin%2Fitems%2F7');
});
```

</details>

Checkpoint: `npx nx test data-access --filter=adminGuard` → `3 passed`.

<!-- exercise-nav -->

---

[« 05c Debounced search](05c-debounced-search.md) · [Index](README.md) · [06b `ItemsApi` HTTP »](06b-items-api-http.md)
