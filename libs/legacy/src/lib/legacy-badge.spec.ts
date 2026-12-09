import { TestBed } from '@angular/core/testing';
import { LegacyBadge } from './legacy-badge';

describe('LegacyBadge', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows ready after the timer', async () => {
    const fixture = TestBed.createComponent(LegacyBadge);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('loading');

    await vi.advanceTimersByTimeAsync(100);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('ready');
  });
});
