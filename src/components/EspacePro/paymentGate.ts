import { ProAccount } from '@/api/models/proAccount'

import { activePlanName } from './profileMapping'

export type PendingPayment = { planId: string | null; planName: string }

const PLAN_RANK: Record<string, number> = {
  'plan-marhaba': 0,
  'plan-oustad': 1,
  'plan-suits': 2,
}

/**
 * A cabinet that chose a paid offer and has not paid for it (the payment was
 * refused, abandoned, or is still with the bank).
 *
 * Completing the profile comes after the payment, not before. A free Access
 * term that was granted at sign-up must not hide a pending Access Plus /
 * Suits payment — otherwise abandoning Mollie/SATIM still opens the space.
 */
export const pendingPayment = (
  account: ProAccount,
  now = Date.now(),
): PendingPayment | null => {
  const pending = (account.planSubscriptions ?? [])
    .filter(
      (subscription) =>
        subscription.status === 'pending' &&
        !subscription.canceledAt &&
        subscription.plan?.name &&
        subscription.plan.name !== 'plan-marhaba',
    )
    .pop()

  if (pending?.plan) {
    // A second checkout leaves the first attempt pending. Once a paid offer is
    // already running, that leftover — including an unfinished upgrade — must
    // not lock the space on the next login or refresh.
    const active = activePlanName(account, now)
    const activeRank = active ? PLAN_RANK[active] ?? 0 : -1
    if (activeRank >= 1) return null
    const pendingRank = PLAN_RANK[pending.plan.name] ?? 1
    if (pendingRank <= activeRank) return null

    return {
      planId: pending.plan.id ?? null,
      planName: pending.plan.displayName ?? pending.plan.name ?? 'votre offre',
    }
  }

  // No unpaid paid offer: a succeed Access (or any active plan) may enter.
  if (activePlanName(account, now)) return null
  return null
}
