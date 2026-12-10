<!-- exercise-nav-top -->
[« 03a Matchers that can fail](03a-matchers.md) · [Index](README.md) · [03c Controlling time »](03c-controlling-time.md)

# Exercise: Stub and spy

Replace what is slow or outside your control, and assert on outcomes before interactions. We're going to test `CheckoutService` with a stub for the payment gateway and the provided in-memory fake for the audit log.

## Goal

Stub, fake or spy: you'll know which one fits which dependency, and when an interaction deserves an assertion.

## 1. Read the seams

`CheckoutService` takes a `PaymentGateway` and an `AuditLog`. Open `libs/domain/src/lib/checkout.service.ts` and `in-memory-audit-log.ts`.

Which collaborator is a stub, which one is a fake? Think about what each one has to do in a test.

Checkpoint: you can say in one sentence why we do not stub the audit log.

<details>
  <summary>Answer: stub or fake</summary>

The payment gateway is a stub: a `vi.fn()` with canned answers, because a real charge is slow and out of our control. The audit log is a fake: `InMemoryAuditLog` really records entries in an array, so we can read them back.

</details>

## 2. Set up the spec and test the result

Each test gets a fresh stub, a fresh fake and a fresh service, so a `beforeEach` builds all three. The gateway stub answers `{ id: 'ch_1' }`. Three days of a 1000-cent drill cost 3000.

> [!TIP]
> Vitest 5 clears the call history of every `vi.fn()` before each test, and we build a fresh one anyway. `toHaveBeenCalledExactlyOnceWith` checks the count and the arguments in one line.

`CheckoutService` has no spec yet. Create the new file `libs/domain/src/lib/checkout.service.spec.ts` and paste this start:

```ts
// libs/domain/src/lib/checkout.service.spec.ts
import { CheckoutService, type PaymentGateway } from './checkout.service';
import { InMemoryAuditLog } from './in-memory-audit-log';
import type { Item } from './types';

const drill: Item = {
  id: 7, name: 'Drill', category: 'tools', description: 'Cordless drill',
  dailyRate: 1000, available: true,
};

describe('CheckoutService', () => {
  let charge: ReturnType<typeof vi.fn<PaymentGateway['charge']>>;
  let audit: InMemoryAuditLog;
  let service: CheckoutService;

  beforeEach(() => {
    // charge = a stub, audit = the fake, service = both together
  });

  // your tests go here
});
```

Fill in the `beforeEach`: `charge` is a `vi.fn<PaymentGateway['charge']>()`, `audit` is a new `InMemoryAuditLog`, and the service gets `{ charge }` and `audit`.

Then write the first test. Let the stub answer `{ id: 'ch_1' }` and check out the drill for three days:

```ts
const result = await service.checkout(drill, 'member', '2026-03-02', '2026-03-05');
```

Assert two things: the result is `{ ok: true, chargeId: 'ch_1', cents: 3000 }`, and the gateway was charged once with `'member'` and `3000`.

<details>
  <summary>Solution: the hook and the first test</summary>

```ts
// libs/domain/src/lib/checkout.service.spec.ts
beforeEach(() => {
  charge = vi.fn<PaymentGateway['charge']>();
  audit = new InMemoryAuditLog();
  service = new CheckoutService({ charge }, audit);
});

it('charges the rental fee and returns the charge id', async () => {
  charge.mockResolvedValue({ id: 'ch_1' });

  const result = await service.checkout(drill, 'member', '2026-03-02', '2026-03-05');

  expect(result).toEqual({ ok: true, chargeId: 'ch_1', cents: 3000 });
  expect(charge).toHaveBeenCalledExactlyOnceWith('member', 3000);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` → `1 passed`.

## 3. The audit entry

The fake lets us read what the service recorded. After a successful payment the log holds exactly one `checkout` entry with the user, the item id and the amount.

Write the test: after the same successful checkout as in step 2, `audit.entries` holds one entry and nothing else: `{ event: 'checkout', details: { user: 'member', itemId: 7, cents: 3000 } }`.

<details>
  <summary>Solution: the audit-entry test</summary>

```ts
// libs/domain/src/lib/checkout.service.spec.ts
it('writes one audit entry with the amount after a successful payment', async () => {
  charge.mockResolvedValue({ id: 'ch_1' });

  await service.checkout(drill, 'member', '2026-03-02', '2026-03-05');

  expect(audit.entries).toEqual([
    { event: 'checkout', details: { user: 'member', itemId: 7, cents: 3000 } },
  ]);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` → `2 passed`.

## 4. The declined payment

The failure path is where bugs hide. Make the stub reject with `new Error('card declined')` and run the same checkout call. Assert three things: the result is `{ ok: false, reason: 'card declined' }`, the log has a `payment-failed` entry (`audit.has('payment-failed')`), and it has no `checkout` entry.

<details>
  <summary>Solution: the declined-payment test</summary>

```ts
// libs/domain/src/lib/checkout.service.spec.ts
it('returns the reason and audits a declined payment', async () => {
  charge.mockRejectedValue(new Error('card declined'));

  const result = await service.checkout(drill, 'member', '2026-03-02', '2026-03-05');

  expect(result).toEqual({ ok: false, reason: 'card declined' });
  expect(audit.has('payment-failed')).toBe(true);
  expect(audit.has('checkout')).toBe(false);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` → `3 passed`.

## 5. The unavailable item

Here the interaction is the behaviour: nobody may be charged. The `vi.fn()` of the gateway is a spy: it records every call. A test double whose calls are the assertion is a mock.

Write the test: check out `{ ...drill, available: false }` with the same user and dates. Assert that the result is `{ ok: false, reason: 'unavailable' }` and that `charge` was never called.

<details>
  <summary>Solution: the unavailable-item test</summary>

```ts
// libs/domain/src/lib/checkout.service.spec.ts
it('does not charge anyone for an unavailable item', async () => {
  const result = await service.checkout(
    { ...drill, available: false }, 'member', '2026-03-02', '2026-03-05',
  );

  expect(result).toEqual({ ok: false, reason: 'unavailable' });
  expect(charge).not.toHaveBeenCalled();
  expect(audit.entries).toHaveLength(0);
});
```

</details>

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` → `4 passed`.

## 6. Break it

Delete the line `this.audit.record('checkout', …)` from the success path of `checkout.service.ts`, run the four tests, then restore the line.

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` with the break → `1 failed | 3 passed` (`writes one audit entry …`); restored → `4 passed`.

## 7. BONUS: a renamed event

> [!NOTE]
> Optional. For when you finish early.

Somebody renames the success event in `checkout.service.ts` from `'checkout'` to `'checkout.completed'`, and changes nothing else. Before you try it, write down the names of the tests you expect to fail. Then make that one change, run the tests, and undo it.

Checkpoint: `npx nx test domain --testNamePattern=CheckoutService` with the rename → `1 failed | 3 passed`; restored → `4 passed`.

<details>
  <summary>Answer: the test that fails, and the one that went weak</summary>

Only the audit-entry test fails: it compares the whole entry, event name included. The declined-payment test stays green, but its line `expect(audit.has('checkout')).toBe(false)` now asks about a name the service never writes. It would stay green even if a declined payment wrote `checkout.completed`. A check on the whole list holds after a rename: `expect(audit.entries.map((e) => e.event)).toEqual(['payment-failed'])`.

</details>

<!-- exercise-nav -->

---

[« 03a Matchers that can fail](03a-matchers.md) · [Index](README.md) · [03c Controlling time »](03c-controlling-time.md)
