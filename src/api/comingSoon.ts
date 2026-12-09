/**
 * Client forfaits shown on the site but not on sale yet: only Qanoune Perso can
 * be bought. This decides what the pages show; the API enforces the same list
 * (backend features/payments/comingSoonPlans) so a direct call is refused too.
 */
export const COMING_SOON_PLANS: readonly string[] = [
  'abonnement-start-up',
  'abonnement-entreprises-pme-mpi-tpe',
  'e-orientation',
]

export const isComingSoonPlan = (slug?: string | null): boolean =>
  Boolean(slug) && COMING_SOON_PLANS.includes(slug as string)
