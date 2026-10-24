import { Product } from './models/product'

/*
 * What a plan costs the professional reading the page.
 *
 * Access Plus is not one price. It is 60 000 DZD for a year in Algeria and 35 €
 * a month everywhere else, because the Algerian rail (SATIM) leaves no mandate
 * behind and so cannot renew a monthly charge — the API decides this in
 * features/payments/planTerm and this shows the same answer.
 *
 * Showing the wrong half is worse than showing nothing: a professional in Alger
 * quoted "35 €" and then charged 60 000 DZD has been misled, and the euro figure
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
export const groupThousands = (amount: number): string =>
  String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

/** The indicative euro→dinar rate the design uses for an equivalent. */
export const EUR_TO_DZD = 150

export type BillingPeriod = 'annuel' | 'mensuel'

/**
 * Access Plus as it is sold: 550 € a year, or 45 € a month, and 82 500 DZD a
 * year in Algeria. Mirrors `ACCESS_PLUS` in the back end's features/payments/
 * planTerm, which is what the gateway really charges; the monthly dinar figure
 * is only an indicative equivalent, because SATIM sells the year, once.
 */
export const ACCESS_PLUS_SLUG = 'plan-oustad'
export const ACCESS_PLUS_PRICES = {
  annuel: { eur: 550, dzd: 82500 },
  mensuel: { eur: 45, dzd: 6750 },
} as const

export const parsePeriod = (value: unknown): BillingPeriod =>
  value === 'mensuel' ? 'mensuel' : 'annuel'

/** The amount and the other-currency equivalent for one choice of period. */
export const accessPlusQuote = (period: BillingPeriod) => ({
  euros: ACCESS_PLUS_PRICES[period].eur,
  dzd: ACCESS_PLUS_PRICES[period].dzd,
  /** Only the year is really charged in dinars; the month is an equivalent. */
  dzdIsExact: period === 'annuel',
  unit: period === 'annuel' ? 'an' : 'mois',
})

/**
 * What a purchase costs, in the currency the buyer will actually be charged and in
 * the other one.
 *
 * The gateway follows the buyer's country — SATIM in dinars for Algeria, Mollie in
 * euros elsewhere — so the amount shown follows it too, the moment they pick the
 * country. Nothing is converted: the dinar figure is the plan's own decided price,
 * and a purchase with no dinar price (a one-off option priced in euros only) simply
 * shows no equivalent rather than an invented one.
 */
export const purchaseLabels = (opts: {
  euro: number
  dzd?: number | null
  country?: string | null
}): { charged: string; other: string | null; otherName: string } => {
  const eur = `${groupThousands(opts.euro)} €`
  const dzd = opts.dzd ? `${groupThousands(opts.dzd)} DZD` : null

  return isDinarCountry(opts.country) && dzd
    ? { charged: dzd, other: eur, otherName: 'Tarif international' }
    : { charged: eur, other: dzd, otherName: 'Tarif en dinars' }
}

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
  period: BillingPeriod = 'annuel',
): string => {
  if (plan.slug === 'plan-marhaba') return '3 mois offerts'
  if (plan.slug === 'plan-suits') return 'Sur devis'

  if (plan.slug === ACCESS_PLUS_SLUG) {
    // Algeria pays the year in dinars; elsewhere the buyer picks the rhythm.
    if (isDinarCountry(country)) {
      return `${groupThousands(ACCESS_PLUS_PRICES.annuel.dzd)} DZD / an`
    }
    const quote = accessPlusQuote(period)
    return `${groupThousands(quote.euros)} € / ${quote.unit}`
  }

  if (isDinarCountry(country)) {
    if (!plan.priceDzd) return 'Sur devis'
    // The dinar term where there is one, otherwise the plan's single term —
    // the same fallback the API applies.
    const term = plan.termDaysDzd || plan.termDays || 365
    return `${groupThousands(plan.priceDzd)} DZD ${perTerm(term)}`
  }

  if (!plan.price) return 'Sur devis'
  return `${groupThousands(plan.price)} € ${perTerm(plan.termDays || 365)}`
}

/**
 * Every rail a plan is sold on, for a reader who has not said where they live.
 *
 * The professional now picks a plan BEFORE entering their country, so the card cannot narrow
 * to one rail yet. Rather than guess (and quote an Algerian the euro figure, or the reverse),
 * it states each price the plan really has, in the same style: "35 € / mois" and
 * "30 000 DZD / 183 jours". Once the country is known, planPriceLabel gives the single answer.
 *
 * Returns one entry per price; a plan with nothing sellable reads "Sur devis".
 */
export const planPriceParts = (plan: Product): string[] => {
  if (plan.slug === 'plan-marhaba') return ['3 mois offerts']
  if (plan.slug === 'plan-suits') return ['Sur devis']

  const parts: string[] = []
  if (plan.price) {
    parts.push(
      `${groupThousands(plan.price)} € ${perTerm(plan.termDays || 365)}`,
    )
  }
  if (plan.priceDzd) {
    const term = plan.termDaysDzd || plan.termDays || 365
    parts.push(`${groupThousands(plan.priceDzd)} DZD ${perTerm(term)}`)
  }
  return parts.length ? parts : ['Sur devis']
}

/**
 * The price of a plan as the design draws it: the euro price large, the dinar
 * price smaller beneath. Both are the catalogue's own figures — nothing is
 * converted — so a plan sold on one rail only simply has no second line.
 * The words ("3 mois offerts", "Sur devis") stay one line.
 */
export const planPriceDisplay = (
  plan: Product,
): { main: string; sub: string | null; detail: string | null } => {
  if (plan.slug === 'plan-marhaba') {
    return { main: '3 mois offerts', sub: null, detail: null }
  }
  if (plan.slug === 'plan-suits') {
    return { main: 'Sur étude', sub: null, detail: null }
  }
  if (plan.slug === ACCESS_PLUS_SLUG) {
    const year = ACCESS_PLUS_PRICES.annuel
    const month = ACCESS_PLUS_PRICES.mensuel
    return {
      main: `${groupThousands(year.eur)} €`,
      sub: `≈ ${groupThousands(year.dzd)} DZD`,
      detail: `par an · ou ${month.eur} € / mois (≈ ${groupThousands(
        month.dzd,
      )} DZD / mois)`,
    }
  }

  const eur = plan.price
    ? `${groupThousands(plan.price)} € ${perTerm(plan.termDays || 365)}`
    : null
  const dzd = plan.priceDzd
    ? `${groupThousands(plan.priceDzd)} DZD ${perTerm(
        plan.termDaysDzd || plan.termDays || 365,
      )}`
    : null

  if (eur) return { main: eur, sub: dzd, detail: null }
  // Dinar-only: the dinar price is the main one, with nothing beneath it.
  return { main: dzd ?? 'Sur devis', sub: null, detail: null }
}

/** 365 -> "un an", 30 -> "un mois", 183 -> "183 jours": a term in running text. */
export const termInWords = (termDays: number): string => {
  if (termDays === 30 || termDays === 31) return 'un mois'
  if (termDays === 365 || termDays === 366) return 'un an'
  return `${termDays} jours`
}

export default planPriceLabel
