import { Product } from '@/api/models/product'
import { groupThousands, isDinarCountry, termWord } from '@/api/planPricing'

/*
 * How a cabinet can pay for a plan, for the country it practises in.
 *
 * Everything about money is read from the plan, so an edit in the admin shows here
 * at once and always matches what the back end then charges. The back end applies
 * the same rule (features/payments/planTerm): the rail follows the country —
 * SATIM in dinars for Algeria, Mollie in euros everywhere else — and a month is a
 * standing order only the euro rail can take.
 */

export type PaymentRail = 'eur' | 'dzd'

/** What the cabinet chooses between. `period` is what the server is asked for. */
export type PayOption = {
  key: string
  /** Sent to the server; absent means "the plan's own term on this rail". */
  period?: 'monthly' | 'annual'
  title: string
  /** The amount charged, in the rail's currency, in major units. */
  amount: number
  currency: 'EUR' | 'DZD'
  /** "/ an", "/ mois", "/ 6 mois". */
  per: string
  termDays: number
  autoRenews: boolean
  /** The same offer on the other rail, when the plan has a figure for it. */
  other: string | null
  /** Why this way of paying cannot be chosen for this cabinet, when it cannot. */
  unavailable?: string
}

/** A term in words for a sentence: "1 an", "1 mois", "6 mois", "45 jours". */
export const termText = (termDays: number): string => {
  const word = termWord(termDays)
  return word === 'an' || word === 'mois' ? `1 ${word}` : word
}

export const railOf = (country?: string | null): PaymentRail =>
  isDinarCountry(country) ? 'dzd' : 'eur'

const eur = (amount: number): string => `${groupThousands(amount)} €`
const dzd = (amount: number): string => `${groupThousands(amount)} DZD`

export const money = (amount: number, currency: 'EUR' | 'DZD'): string =>
  currency === 'EUR' ? eur(amount) : dzd(amount)

/** The ways this plan can be paid for a cabinet on this rail, the likeliest first. */
export const payOptions = (plan: Product, rail: PaymentRail): PayOption[] => {
  const options: PayOption[] = []

  if (rail === 'eur') {
    if (plan.annualPrice) {
      options.push({
        key: 'annual',
        period: 'annual',
        title: 'Annuel',
        amount: plan.annualPrice,
        currency: 'EUR',
        per: '/ an',
        termDays: 365,
        autoRenews: false,
        other: plan.annualPriceDzd ? dzd(plan.annualPriceDzd) : null,
      })
    }
    if (plan.price) {
      options.push({
        key: 'monthly',
        period: 'monthly',
        title: 'Mensuel',
        amount: plan.price,
        currency: 'EUR',
        per: `/ ${termWord(plan.termDays || 30)}`,
        termDays: plan.termDays || 30,
        autoRenews: Boolean(plan.isRecurring),
        other: null,
      })
    }
    return options
  }

  // Dinars: SATIM takes one payment and leaves nothing to renew with, so a month
  // is shown but cannot be chosen. A year if the plan has one, otherwise the plan's
  // own term.
  if (plan.annualPriceDzd) {
    options.push({
      key: 'annual',
      period: 'annual',
      title: 'Annuel',
      amount: plan.annualPriceDzd,
      currency: 'DZD',
      per: '/ an',
      termDays: 365,
      autoRenews: false,
      other: plan.annualPrice ? eur(plan.annualPrice) : null,
    })
  } else if (plan.priceDzd) {
    const termDays = plan.termDaysDzd || plan.termDays || 365
    options.push({
      key: 'default',
      title:
        termDays >= 360 ? 'Annuel' : `Paiement unique · ${termWord(termDays)}`,
      amount: plan.priceDzd,
      currency: 'DZD',
      per: `/ ${termWord(termDays)}`,
      termDays,
      autoRenews: false,
      other: plan.price
        ? `${eur(plan.price)} / ${termWord(plan.termDays || 30)}`
        : null,
    })
  }
  if (plan.price) {
    options.push({
      key: 'monthly',
      period: 'monthly',
      title: 'Mensuel',
      amount: plan.price,
      currency: 'EUR',
      per: `/ ${termWord(plan.termDays || 30)}`,
      termDays: plan.termDays || 30,
      autoRenews: Boolean(plan.isRecurring),
      other: null,
      unavailable: 'Paiement mensuel en euros, hors Algérie',
    })
  }
  return options
}

/** The lines under "Conditions de paiement" for the chosen option. */
export const termsFor = (option: PayOption): string[] => {
  const total = money(option.amount, option.currency)
  const lines: string[] = []
  if (option.autoRenews) {
    lines.push(
      `${total} prélevés automatiquement chaque ${termWord(
        option.termDays,
      )}, à la date anniversaire de la souscription (paiement mensuel en euros uniquement).`,
      'Le paiement mensuel repose sur une autorisation de prélèvement donnée au prestataire de paiement lors de ce premier paiement.',
    )
  } else if (option.currency === 'EUR') {
    lines.push(
      `${total} réglés en une fois pour ${termText(option.termDays)} d’accès.`,
      'Pas de renouvellement annuel automatique dans cette offre.',
    )
  } else {
    lines.push(
      `${total} réglés en une fois pour ${termText(option.termDays)} d’accès à partir de la souscription.`,
      'Pas de prélèvement automatique : le renouvellement se fait à la main, et nous vous prévenons par e-mail avant l’échéance.',
    )
  }
  lines.push(
    'Résiliation et rétractation : voir les conditions générales de vente.',
  )
  return lines
}

export const secureLine = (option: PayOption): string =>
  option.currency === 'EUR'
    ? 'Paiement sécurisé via Mollie en euros : aucune donnée bancaire n’est saisie sur cette page.'
    : 'Paiement sécurisé en dinars sur la page de la banque : aucune donnée bancaire n’est saisie sur cette page.'
