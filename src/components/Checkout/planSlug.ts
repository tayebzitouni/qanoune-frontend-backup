/**
 * The offer named in a link: the catalogue's own slug, or the names the plans
 * page and the design use (`access`, `access-plus`, `suits`).
 */
const ALIASES: Record<string, string> = {
  access: 'plan-marhaba',
  'access-plus': 'plan-oustad',
  accessplus: 'plan-oustad',
  suits: 'plan-suits',
}

export const planSlugFromQuery = (value: unknown): string | null => {
  if (typeof value !== 'string' || !value.trim()) return null
  const key = value.trim().toLowerCase()
  return ALIASES[key] ?? key
}

/** The payment page for an offer. */
export const checkoutHref = (slug: string): string =>
  `/paiement?plan=${encodeURIComponent(slug)}`
