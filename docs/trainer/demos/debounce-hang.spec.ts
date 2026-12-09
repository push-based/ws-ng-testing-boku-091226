// libs/ui/src/lib/demo/debounce-hang.spec.ts — trainer demo (Advanced Component Testing): copy here, run, delete
import { TestBed } from '@angular/core/testing';
import { CatalogSearch } from '../catalog-search';

function type(fixture: { nativeElement: HTMLElement }, text: string) {
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input'));
}

describe('debounce hang', () => {
  afterEach(() => vi.useRealTimers());

  it('hangs: default fake timers, then whenStable', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(CatalogSearch);
    await fixture.whenStable(); // times out after 5 s
  });

  it('pattern 1: run all timers', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(CatalogSearch);
    const term = vi.fn();
    fixture.componentInstance.termChange.subscribe(term);
    await vi.runAllTimersAsync();
    type(fixture, 'tent');
    await vi.runAllTimersAsync();
    expect(term).toHaveBeenCalledExactlyOnceWith('tent');
  });

  it('pattern 3: fake only what you need', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    const fixture = TestBed.createComponent(CatalogSearch);
    const term = vi.fn();
    fixture.componentInstance.termChange.subscribe(term);
    await fixture.whenStable();
    type(fixture, 'tent');
    await vi.advanceTimersByTimeAsync(300);
    expect(term).toHaveBeenCalledExactlyOnceWith('tent');
  });
});
