// libs/domain/src/lib/demo/spy-leak.spec.ts — trainer demo (Unit Testing Patterns): copy here, run, delete
const clock = { today: () => '2026-03-02' };
const dayLabel = () => (clock.today() === '2026-03-02' ? 'Monday' : 'another day');

describe('spy leak', () => {
  it('pretends it is Tuesday', () => {
    vi.spyOn(clock, 'today').mockReturnValue('2026-03-03');
    expect(dayLabel()).toBe('another day');
  });

  it('expects the real clock', () => {
    expect(dayLabel()).toBe('Monday'); // red when it runs after the test above
  });
});
