import { TestBed } from '@angular/core/testing';
import { ErrorBanner } from './feedback';

describe('ErrorBanner', () => {
  it('announces the message and offers a retry', async () => {
    const fixture = TestBed.createComponent(ErrorBanner);
    fixture.componentRef.setInput('message', 'Could not load the catalog.');
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Could not load the catalog.',
    );
    el.querySelector('button')?.click();
    expect(retry).toHaveBeenCalledOnce();
  });
});
