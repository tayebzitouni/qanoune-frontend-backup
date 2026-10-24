import { ProAccount } from '@/api/models/proAccount'

import { activePlanName } from './profileMapping'

export type PendingPayment = { planId: string | null; planName: string }

/**
 * A cabinet that chose a paid offer and has not paid for it (the payment was
 * refused, abandoned, or is still with the bank).
 *
 * Such a cabinet has no active plan, so the space does not open on the profile:
 * completing it comes after the payment, not before. An account that never chose
 * a paid offer, or whose paid offer simply expired, is not held up here — the
 * plans page deals with those.
 */
export const pendingPayment = (
  account: ProAccount,
  now = Date.now(),
): PendingPayment | null => {
  if (activePlanName(account, now)) return null

  const pending = (account.planSubscriptions ?? [])
    .filter(
      (subscription) =>
        subscription.status === 'pending' &&
        !subscription.canceledAt &&
        subscription.plan?.name &&
        subscription.plan.name !== 'plan-marhaba',
    )
    .pop()

  if (!pending?.plan) return null
  return {
    planId: pending.plan.id ?? null,
    planName: pending.plan.displayName ?? pending.plan.name ?? 'votre offre',
  }
}
