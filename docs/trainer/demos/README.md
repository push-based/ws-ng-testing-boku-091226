# Trainer demos

Copy a demo into the path named on its first line, run it, then delete it. They are red on purpose, so they
do not live inside the projects.

| Demo | Deck | Copy to | Run | What you show |
|---|---|---|---|---|
| `spy-leak.spec.ts` | Unit Testing Patterns | `libs/domain/src/lib/demo/` | `npx nx test domain --output-style=stream -- --testNamePattern="spy leak"` | test 2 fails only after test 1; add `restoreMocks: true` to `libs/domain/vitest.config.mts` → both green |
| `debounce-hang.spec.ts` | Advanced Component Testing | `libs/ui/src/lib/demo/` (needs the 05c solution: `start/06` or `solutions`) | `npx nx test ui --output-style=stream --filter="debounce hang"` | test 1 times out after 5 s (default fake timers + `whenStable`); pattern 1 (`runAllTimersAsync`) and pattern 3 (fake only `setInterval`, `clearInterval`, `Date`) pass |

Why pattern 3 works: RxJS `debounceTime` reads `Date.now()` and schedules with
`setInterval`, while the zoneless scheduler uses `setTimeout`: fake the first two, keep the last real.
