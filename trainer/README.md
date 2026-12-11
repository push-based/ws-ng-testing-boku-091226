# Trainer material

- `checkout-refactor.patch`: apply live at the end of the Unit Testing Patterns deck (`git apply trainer/checkout-refactor.patch`).
  `CheckoutService.checkout` takes one request object instead of five arguments and the audit event is renamed
  from `checkout` to `checkout.completed`. Tests that call the old signature break at compile time; tests that
  assert on the audit event name break at run time. Undo with `git apply -R trainer/checkout-refactor.patch`.

- `rename-css.patch`: the participants apply it in step 1 of exercise 09c (`git apply trainer/rename-css.patch`) and undo it in step 4. It renames five CSS classes in the app
  (`login-form`, `btn-primary`, `catalog-list`, `search-box`, `item-name`) and touches no spec: the old CSS-based
  `catalog-legacy.spec.ts` goes red, a spec written with role and label locators stays green. Undo with
  `git apply -R trainer/rename-css.patch`. The same change exists as the branch `trainer/rename-css`.
- `broken-e2e.patch`: applied by the participants in exercise 11c (`git apply trainer/broken-e2e.patch`). It adds three specs to
  `apps/gearbox-e2e/src/`: `search-box.spec.ts` (wrong role), `rentals-list.spec.ts` (wrong data) and `catalog-count.spec.ts`
  (a race, the bonus step). It changes no existing file, so it applies on any branch.
- `demos/one-shot.spec.ts`: the one-shot-read demo of the Actions and Assertions deck. Copy it into `apps/gearbox-e2e/src/`, run it with
  `npm run e2e:slow -- one-shot`, then delete the copy. It passes against the normal API and fails against the slow one.
- Catch-up: the branch `solutions` is `main` plus one commit per exercise, in exercise order. The tags `start/02` … `start/12`
  mark the state before each exercise group (`start/06` = before the 06 exercises). For a participant who fell behind:
  `git add -A && git commit -m "my work so far"`, then `git switch -c catchup-06 start/06`. After a change on `main`, run
  `tools/restack-solutions.sh`; `tools/push-delivery.sh <git url>` fills an empty delivery repository.
