import { Product } from './models/product'

/*
 * What a plan costs the professional reading the page.
 *
 * Access Plus is not one price. It is 60 000 DA for a year in Algeria and 35 €
 * a month everywhere else, because the Algerian rail (SATIM) leaves no mandate
 * behind and so cannot renew a monthly charge — the API decides this in
 * features/payments/planTerm and this shows the same answer.
 *
 * Showing the wrong half is worse than showing nothing: a professional in Alger
 * quoted "35 €" and then charged 60 000 DA has been misled, and the euro figure
 * rendered as dinars reads as a hundredfold discount.
 *
 * Kept pure, and away from the form, so the two rails can be pinned in a test.
 */

/**
 * Algeria, however the country list spells it.
 *
 * The select sends the country's display name — 'Algérie' — not a code, so
 * accents and case have to be forgiven. Deliberately narrow: anything this does
 * not recognise falls to the euro rail, which is what the API does too.
 */
export const isDinarCountry = (country?: string | null): boolean => {
  if (!country) return false

  const key = country.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

  return ['algerie', 'algeria', 'dz', 'dza'].includes(key)
}

/** 60000 → "60 000", with a no-break space so it never wraps mid-number. */
const groupThousands = (amount: number): string =>
  String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

/** 30 → "/ mois", 365 → "/ an". */
const perTerm = (termDays: number): string => {
  if (termDays === 30 || termDays === 31) return '/ mois'
  if (termDays === 365 || termDays === 366) return '/ an'
  return `/ ${termDays} jours`
}

/**
 * The short price line for a plan card, for a professional in this country.
 *
 * 'Sur devis' covers both the plan that genuinely is quoted on request and the
 * plan with no price on this professional's rail — in either case there is no
 * figure that can honestly be shown.
 */
export const planPriceLabel = (
  plan: Product,
  country?: string | null,
): string => {
  if (plan.slug === 'plan-marhaba') return '3 mois offerts'
  if (plan.slug === 'plan-suits') return 'Sur devis'

  if (isDinarCountry(country)) {
    if (!plan.priceDzd) return 'Sur devis'
    // The dinar term where there is one, otherwise the plan's single term —
    // the same fallback the API applies.
    const term = plan.termDaysDzd || plan.termDays || 365
    return `${groupThousands(plan.priceDzd)} DA ${perTerm(term)}`
  }

  if (!plan.price) return 'Sur devis'
  return `${groupThousands(plan.price)} € ${perTerm(plan.termDays || 365)}`
}

export default planPriceLabel
