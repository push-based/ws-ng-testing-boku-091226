import { inputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OverdueHighlight } from './overdue-highlight';

describe('OverdueHighlight', () => {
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

  it('leaves a rental that is not overdue alone', async () => {
    const { fixture, el } = create(false);
    await fixture.whenStable();

    expect(el.classList).not.toContain('overdue');
    expect(el.dataset['overdue']).toBeUndefined();
  });

  it('follows the input when it changes', async () => {
    const { overdue, fixture, el } = create(false);
    await fixture.whenStable();

    overdue.set(true);
    await fixture.whenStable();

    expect(el.classList).toContain('overdue');
  });
});
