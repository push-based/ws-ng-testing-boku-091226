import { outputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogSearch } from './catalog-search';

describe('CatalogSearch', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function setup() {
    const emitted = vi.fn<(term: string) => void>();
    const fixture = TestBed.createComponent(CatalogSearch, {
      bindings: [outputBinding('termChange', emitted)],
    });
    await fixture.whenStable(); // first render, with real timers
    vi.useFakeTimers();

    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const type = (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    return { emitted, type };
  }

  it('emits once, with the last value, when the user stops typing', async () => {
    const { emitted, type } = await setup();

    type('d');
    await vi.advanceTimersByTimeAsync(100);
    type('dr');
    await vi.advanceTimersByTimeAsync(100);
    type('dri');
    await vi.advanceTimersByTimeAsync(299);
    expect(emitted).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(emitted).toHaveBeenCalledExactlyOnceWith('dri');
  });
});
