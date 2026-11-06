import { ProAccount } from '@/api/models/proAccount'
import { pendingPayment } from '@/components/EspacePro/paymentGate'

const account = (subscriptions: ProAccount['planSubscriptions']): ProAccount =>
  ({
    planSubscriptions: subscriptions,
  }) as ProAccount

describe('pendingPayment', () => {
  it('blocks the space when Access Plus is pending even if Access succeeded', () => {
    const result = pendingPayment(
      account([
        {
          status: 'succeed',
          canceledAt: null,
          expireAt: new Date(Date.now() + 86_400_000).toISOString(),
          startAt: new Date().toISOString(),
          plan: { id: 'a', name: 'plan-marhaba', displayName: 'Access' },
        },
        {
          status: 'pending',
          canceledAt: null,
          expireAt: null,
          startAt: new Date().toISOString(),
          plan: {
            id: 'b',
            name: 'plan-oustad',
            displayName: 'Access Plus',
          },
        },
      ] as never),
    )

    expect(result).toEqual({
      planId: 'b',
      planName: 'Access Plus',
    })
  })

  it('opens the space when Access Plus is already paid despite an older pending attempt', () => {
    expect(
      pendingPayment(
        account([
          {
            status: 'pending',
            canceledAt: null,
            expireAt: null,
            startAt: new Date(Date.now() - 60_000).toISOString(),
            plan: {
              id: 'old',
              name: 'plan-oustad',
              displayName: 'Access Plus',
            },
          },
          {
            status: 'succeed',
            canceledAt: null,
            expireAt: new Date(Date.now() + 86_400_000).toISOString(),
            startAt: new Date().toISOString(),
            plan: {
              id: 'paid',
              name: 'plan-oustad',
              displayName: 'Access Plus',
            },
          },
        ] as never),
      ),
    ).toBeNull()
  })

  it('opens the space when Access Plus is paid even if a Suits checkout is still open', () => {
    expect(
      pendingPayment(
        account([
          {
            status: 'succeed',
            canceledAt: null,
            expireAt: new Date(Date.now() + 86_400_000).toISOString(),
            startAt: new Date().toISOString(),
            plan: {
              id: 'paid',
              name: 'plan-oustad',
              displayName: 'Access Plus',
            },
          },
          {
            status: 'pending',
            canceledAt: null,
            expireAt: null,
            startAt: new Date().toISOString(),
            plan: {
              id: 'suits',
              name: 'plan-suits',
              displayName: 'Access Suits',
            },
          },
        ] as never),
      ),
    ).toBeNull()
  })

  it('lets a plain Access cabinet through', () => {
    expect(
      pendingPayment(
        account([
          {
            status: 'succeed',
            canceledAt: null,
            expireAt: new Date(Date.now() + 86_400_000).toISOString(),
            startAt: new Date().toISOString(),
            plan: { id: 'a', name: 'plan-marhaba', displayName: 'Access' },
          },
        ] as never),
      ),
    ).toBeNull()
  })
})
