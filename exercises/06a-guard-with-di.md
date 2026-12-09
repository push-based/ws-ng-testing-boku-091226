<!-- exercise-nav-top -->
[« 05c Debounced search](05c-debounced-search.md) · [Index](README.md) · [06b `ItemsApi` HTTP »](06b-items-api-http.md)

# Exercise: Guard with DI

Code that calls `inject()` can be tested without a component: replace the dependency in the injector and run the function inside an injection context. We're going to test `adminGuard` that way, with a replaced `Session` service.

## Goal

Code that uses dependency injection needs no component to be tested. The injector alone is enough, and you'll know how to use it.

## 1. Read the guard

Open `libs/data-access/src/lib/guards.ts`. `adminGuard` injects two things, `Session` and `Router`, and has three outcomes:

| Who | Result |
| --- | --- |
| an admin | `true` |
| a signed-in member | a redirect to `/catalog` |
| a visitor | a redirect to `/login` with the return URL |

The real `Session` calls `HttpClient` and reads `localStorage`. The guard only asks it two questions, through the computed signals `isAdmin()` and `isLoggedIn()`. A stub with these two answers is all the test needs.

Checkpoint: you can name the two signals of `Session` that `adminGuard` reads.

## 2. An admin passes

The guard has no spec yet. Create the new file `libs/data-access/src/lib/guards.spec.ts`. The guard ignores its first argument and reads `state.url`, so two small objects are enough. Paste this start. The comments mark the parts you write:

```ts
// libs/data-access/src/lib/guards.spec.ts
import { TestBed } from '@angular/core/testing';
import {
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
        /* replace Session with an object that answers isAdmin() and isLoggedIn() */
      ],
    });
    return /* run adminGuard(route, state) inside an injection context */;
  }

  it('lets an admin through', () => {
    /* ... */
  });
});
```

Complete `runGuard`: provide `Session` with `useValue` and an object whose `isAdmin()` and `isLoggedIn()` return the two given answers, and run `adminGuard(route, state)` inside `TestBed.runInInjectionContext`. Then write the test: `runGuard({ isAdmin: true, isLoggedIn: true })` returns `true`.

<details>
  <summary>Solution: the runGuard helper and the admin test</summary>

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

  it('lets an admin through', () => {
    expect(runGuard({ isAdmin: true, isLoggedIn: true })).toBe(true);
  });
});
```

`RedirectCommand` and `Router` are imported for step 3.

</details>

Checkpoint: `npx nx test data-access --filter=adminGuard` → `1 passed`.

## 3. A member is redirected

The guard on the slides returns a `UrlTree`. This guard wraps its `UrlTree` in a `RedirectCommand`, the newer return type for a redirect. Its `redirectTo` is the `UrlTree`; `Router.serializeUrl` turns it into a string we can compare.

Write the test for a signed-in member: `runGuard({ isAdmin: false, isLoggedIn: true })` must return a `RedirectCommand` whose URL is `/catalog`. Import `RedirectCommand` and `Router` from `@angular/router`.

<details>
  <summary>Solution: the redirectUrl helper and the member test</summary>

```ts
// libs/data-access/src/lib/guards.spec.ts
function redirectUrl(result: unknown): string {
  expect(result).toBeInstanceOf(RedirectCommand);
  const { redirectTo } = result as RedirectCommand;
  return TestBed.inject(Router).serializeUrl(redirectTo);
}

it('sends a signed-in member to the catalog', () => {
  const result = runGuard({ isAdmin: false, isLoggedIn: true });

  expect(redirectUrl(result)).toBe('/catalog');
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
