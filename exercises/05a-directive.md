<!-- exercise-nav-top -->
[« 04b CD lab](04b-cd-lab.md) · [Index](README.md) · [05b `@defer` states (bonus) »](05b-defer-states.md)

# Exercise: Directive

A directive has no template of its own, so its test needs a host element. We're going to test the attribute directive `OverdueHighlight`, which puts a class and a data attribute on its host. Angular 22.2 can create the host for us.

## Goal

Directives have no template of their own. You'll test one anyway, through a host element.

## 1. Create the directive on a host and test the overdue state

`TestBed.createDirective` makes a host element and applies the directive to it.

> [!WARNING]
> Pass `tagName: 'li'` for an attribute selector. Without it Angular stops with `Cannot determine tag name for _OverdueHighlight`.

Open `libs/ui/src/lib/overdue-highlight.ts`. The input is a boolean with the alias `gbOverdueHighlight`. The directive has no spec yet. Create the new file `libs/ui/src/lib/overdue-highlight.spec.ts`. Paste this start. The comments mark the parts you write:

```ts
// libs/ui/src/lib/overdue-highlight.spec.ts
import { inputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OverdueHighlight } from './overdue-highlight';

describe('OverdueHighlight', () => {
  function create(initial: boolean) {
    const overdue = signal(initial);
    const fixture = TestBed.createDirective(OverdueHighlight, {
      /* a tag name, and a binding for the alias 'gbOverdueHighlight' */
    });
    return { overdue, fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('marks an overdue rental', async () => {
    /* create(true), wait, assert the class and the data attribute */
  });
});
```

Complete `create`: pass the tag name and an `inputBinding` for the alias `gbOverdueHighlight` with the `overdue` signal. Then write the first test: `create(true)`, `await fixture.whenStable()`, and expect the host element to have the class `overdue` and `data-overdue` set to `'true'` (`el.dataset['overdue']`).

<details>
  <summary>Solution: the helper and the first test</summary>

```ts
// libs/ui/src/lib/overdue-highlight.spec.ts
function create(initial: boolean) {
  const overdue = signal(initial);
  const fixture = TestBed.createDirective(OverdueHighlight, {
    tagName: 'li',
    bindings: [inputBinding('gbOverdueHighlight', overdue)],
  });
  return { overdue, fixture, el: fixture.nativeElement as HTMLElement };
}

it('marks an overdue rental', async () => {
  const { fixture, el } = create(true);
  await fixture.whenStable();

  expect(el.classList).toContain('overdue');
  expect(el.dataset['overdue']).toBe('true');
});
```

</details>

Checkpoint: `npx nx test ui --filter=OverdueHighlight` → `1 passed`.

## 2. Test the other state

A rental that is not overdue must stay unmarked. Write the test: `create(false)`, wait, and expect no class `overdue` and no `data-overdue` attribute.

<details>
  <summary>Solution: the test for a rental that is not overdue</summary>

```ts
// libs/ui/src/lib/overdue-highlight.spec.ts
it('leaves a rental that is not overdue alone', async () => {
  const { fixture, el } = create(false);
  await fixture.whenStable();

  expect(el.classList).not.toContain('overdue');
  expect(el.dataset['overdue']).toBeUndefined();
});
```

</details>

Checkpoint: `npx nx test ui --filter=OverdueHighlight` → `2 passed`.

## 3. Test the change

Directives react to input changes. Write the test: `create(false)`, wait, set the `overdue` signal to `true`, wait again, and expect the class `overdue`.

<details>
  <summary>Solution: the test for an input change</summary>

```ts
// libs/ui/src/lib/overdue-highlight.spec.ts
it('follows the input when it changes', async () => {
  const { overdue, fixture, el } = create(false);
  await fixture.whenStable();

  overdue.set(true);
  await fixture.whenStable();

  expect(el.classList).toContain('overdue');
});
```

</details>

Checkpoint: `npx nx test ui --filter=OverdueHighlight` → `3 passed`.

## 4. Break it

In `overdue-highlight.ts` you will delete the line `'[class.overdue]': 'overdue()',` from `host`. Write down first which of the three tests you expect to turn red. Then delete the line, run the tests, and restore the line.

Checkpoint: `npx nx test ui --filter=OverdueHighlight`: with the break → `2 failed | 1 passed`; restored → `3 passed`.

## 5. BONUS: the host component variant

> [!NOTE]
> Optional. For when you finish early.

Test the same directive through a throw-away host component. Create the new file `libs/ui/src/lib/overdue-highlight-host.spec.ts` with a `describe` block named `OverdueHighlight (host component)`, so that the same filter picks it up. The host has the template `<li [gbOverdueHighlight]="overdue()">Drill</li>` and `imports: [OverdueHighlight]`. This works on every Angular version. Which version do you prefer to read?

<details>
  <summary>Solution: the host component spec</summary>

```ts
// libs/ui/src/lib/overdue-highlight-host.spec.ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OverdueHighlight } from './overdue-highlight';

@Component({
  imports: [OverdueHighlight],
  template: `<li [gbOverdueHighlight]="overdue()">Drill</li>`,
})
class Host {
  readonly overdue = signal(true);
}

describe('OverdueHighlight (host component)', () => {
  it('marks an overdue rental', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const li = (fixture.nativeElement as HTMLElement).querySelector('li')!;
    expect(li.classList).toContain('overdue');
    expect(li.dataset['overdue']).toBe('true');
  });
});
```

</details>

Checkpoint: `npx nx test ui --filter=OverdueHighlight` → `4 passed`.

<!-- exercise-nav -->

---

[« 04b CD lab](04b-cd-lab.md) · [Index](README.md) · [05b `@defer` states (bonus) »](05b-defer-states.md)
