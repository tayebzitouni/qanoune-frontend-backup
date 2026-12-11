import { Product } from './models/product'

/*
 * What a plan costs the professional reading the page.
 *
 * Access Plus is not one price. It is 30 000 DZD for six months in Algeria and
 * 35 € a month (or 420 € a year) everywhere else, because the Algerian rail
 * (SATIM) leaves no mandate behind and so cannot renew a monthly charge — the API
 * decides this in features/payments/planTerm and this shows the same answer.
 *
 * Showing the wrong half is worse than showing nothing: a professional in Alger
 * quoted "35 €" and then charged 30 000 DZD has been misled, and the euro figure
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

/**
 * A term in words: 30 → "mois", 365 → "an", 183 → "6 mois", 45 → "45 jours".
 * Months are recognised within a few days of a whole number, because a
 * six-month term is 182 or 183 days depending on who counts.
 */
export const termWord = (termDays: number): string => {
  if (termDays === 30 || termDays === 31) return 'mois'
  if (termDays === 365 || termDays === 366) return 'an'
  const months = Math.round(termDays / 30.4)
  if (months >= 2 && months < 12 && Math.abs(termDays - months * 30.4) <= 4) {
    return `${months} mois`
  }
  return `${termDays} jours`
}

/** 30 → "/ mois", 365 → "/ an", 183 → "/ 6 mois". */
const perTerm = (termDays: number): string => `/ ${termWord(termDays)}`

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

  const eur = plan.price
    ? `${groupThousands(plan.price)} € ${perTerm(plan.termDays || 365)}`
    : null
  const dzd = plan.priceDzd
    ? `${groupThousands(plan.priceDzd)} DZD ${perTerm(
        plan.termDaysDzd || plan.termDays || 365,
      )}`
    : null

  // Outside Algeria the plan is euros, by the month or — when it has one — by the
  // year, shown under the monthly price.
  const sub = plan.annualPrice
    ? `ou ${groupThousands(plan.annualPrice)} € / an`
    : null
  // In Algeria it is the dinar term paid at once ("6 mois à 30 000 DZD"); a year in
  // dinars is added only when the plan carries one.
  const dinarTerm = termLabel(plan.termDaysDzd || plan.termDays || 365)
  const detail =
    eur && plan.priceDzd
      ? `En Algérie : ${dinarTerm} à ${groupThousands(plan.priceDzd)} DZD${
          plan.annualPriceDzd
            ? ` ou 1 an à ${groupThousands(plan.annualPriceDzd)} DZD`
            : ''
        }`
      : null
  if (eur) return { main: eur, sub, detail }
  // Dinar-only: the dinar price is the main one, with nothing beneath it.
  return { main: dzd ?? 'Sur devis', sub: null, detail: null }
}

/** 183 → "6 mois", 30 → "1 mois", 365 → "1 an": a term at the start of a phrase. */
const termLabel = (termDays: number): string => {
  const word = termWord(termDays)
  return word === 'an' || word === 'mois' ? `1 ${word}` : word
}

/** 365 -> "un an", 30 -> "un mois", 183 -> "183 jours": a term in running text. */
export const termInWords = (termDays: number): string => {
  if (termDays === 30 || termDays === 31) return 'un mois'
  if (termDays === 365 || termDays === 366) return 'un an'
  return `${termDays} jours`
}

export const professionalCardPrice = (plan: Product) => {
  if (plan.slug === 'plan-marhaba') {
    return { main: 'Gratuit', sub: '3 mois', period: null, detail: null }
  }
  if (plan.slug === 'plan-oustad' && plan.annualPrice) {
    return {
      main: `${groupThousands(plan.annualPrice)} €`,
      sub: plan.annualPriceDzd
        ? `${groupThousands(plan.annualPriceDzd)} DZD`
        : null,
      period: 'par an',
      detail: plan.annualPriceDzd ? null : planPriceDisplay(plan).detail,
    }
  }
  return { ...planPriceDisplay(plan), period: null }
}

export default planPriceLabel
