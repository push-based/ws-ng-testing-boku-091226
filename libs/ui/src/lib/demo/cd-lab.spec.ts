import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PlainCounter, SignalCounter } from './cd-lab';

type Prediction = 'fresh' | 'stale' | undefined;

/**
 * Exercise 04b. Each cell changes the counter from 0 to 1, then waits in one of two ways and
 * reads the DOM. Predict 'fresh' (the DOM shows 1) or 'stale' (it still shows 0) for every
 * cell below. A cell without a prediction is skipped, so the file is green until you fill it in.
 */
const predictions: Record<string, Prediction> = {
  'plain field + detectChanges': undefined,
  'plain field + whenStable': undefined,
  'signal + detectChanges': undefined,
  'signal + whenStable': undefined,
};

async function domAfterBump(
  component: Type<{ bump(): void }>,
  wait: 'detectChanges' | 'whenStable',
): Promise<'fresh' | 'stale'> {
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable(); // first render: the DOM shows 0
  fixture.componentInstance.bump(); // the state is now 1

  if (wait === 'detectChanges') fixture.detectChanges();
  else await fixture.whenStable();

  const text = (fixture.nativeElement as HTMLElement).textContent?.trim();
  return text === '1' ? 'fresh' : 'stale';
}

describe('CD lab', () => {
  const cells = [
    ['plain field + detectChanges', PlainCounter, 'detectChanges'],
    ['plain field + whenStable', PlainCounter, 'whenStable'],
    ['signal + detectChanges', SignalCounter, 'detectChanges'],
    ['signal + whenStable', SignalCounter, 'whenStable'],
  ] as const;

  for (const [name, component, wait] of cells) {
    it.skipIf(!predictions[name])(name, async () => {
      expect(await domAfterBump(component, wait)).toBe(predictions[name]);
    });
  }
});
