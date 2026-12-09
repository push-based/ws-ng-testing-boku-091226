import { TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { LegacyBadge } from './legacy-badge';

describe('LegacyBadge (Jasmine, zone.js helpers)', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [LegacyBadge],
    }).compileComponents();
  }));

  it('shows ready after the timer (fakeAsync)', fakeAsync(() => {
    const fixture = TestBed.createComponent(LegacyBadge);
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('ready');
  }));
});
