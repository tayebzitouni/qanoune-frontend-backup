import { PaymentRail } from '@/api/models/auth'
import { Product } from '@/api/models/product'
import { groupThousands, isDinarCountry, termWord } from '@/api/planPricing'
import { planName } from '@/components/Adhesion/plans'

/*
 * What the payment page says about an offer, for the way the visitor chose to pay.
 *
 * Nobody has said where they live yet — the page asks nothing — so the way to pay
 * is the choice: euros (Mollie, renewed automatically when the plan renews) or
 * dinars (SATIM, paid once and renewed by hand). Everything about money is read
 * from the plan, so an edit in the admin shows here at once and always matches
 * what the back end then charges.
 */

/** The Access trial is free whatever its row says; a plan with no price is free. */
export const isPayable = (plan: Product): boolean =>
  plan.slug !== 'plan-marhaba' && Boolean(plan.price || plan.priceDzd)

/** One way to pay, drawn as a card on the page. */
export type RailOption = {
  rail: PaymentRail
  /** "Europe et international", "Algérie". */
  title: string
  /** "35 € / mois", "30 000 DZD / 6 mois". */
  price: string
  /** "Prélèvement automatique", "Paiement unique". */
  detail: string
}

export type CheckoutView = {
  name: string
  payable: boolean
  /** The line under the title: why nothing is asked, or what to choose. */
  hero: string
  /** "Mensuelle", "Paiement unique · 6 mois", "3 mois offerts"… */
  formula: string
  /** How it is paid, for the summary; null when nothing is paid. */
  payment: string | null
  /** The headline amount, "35 €", "30 000 DZD", "0 €". */
  total: string
  /** The same offer on the other rail, in smaller type: "ou 30 000 DZD / 6 mois". */
  other: string | null
  /** "Total aujourd’hui", or "Montant par échéance" for a renewing plan. */
  totalLabel: string
  /** One line under the total, when there is something to add. */
  totalNote: string | null
  terms: string[]
  button: string
  /** Priced on no rail the visitor chose: the page says so and does not charge. */
  unavailable?: boolean
}

const CGV_LINE =
  'Les modalités de résiliation et de rétractation figurent dans les conditions générales de vente.'

const eur = (plan: Product): string | null =>
  plan.price ? `${groupThousands(plan.price)} €` : null
const dzd = (plan: Product): string | null =>
  plan.priceDzd ? `${groupThousands(plan.priceDzd)} DZD` : null
const eurTerm = (plan: Product): number => plan.termDays || 365
const dzdTerm = (plan: Product): number =>
  plan.termDaysDzd || plan.termDays || 365

/** The ways this offer can be paid: one card per rail it has a price on. */
export const railOptions = (plan: Product): RailOption[] => {
  if (!isPayable(plan)) return []
  const options: RailOption[] = []
  if (plan.price) {
    options.push({
      rail: 'eur',
      title: 'Europe et international',
      price: `${eur(plan)} / ${termWord(eurTerm(plan))}`,
      detail: plan.isRecurring
        ? 'Prélèvement automatique, en euros'
        : 'Paiement unique, en euros',
    })
  }
  if (plan.priceDzd) {
    options.push({
      rail: 'dzd',
      title: 'Algérie',
      price: `${dzd(plan)} / ${termWord(dzdTerm(plan))}`,
      detail: 'Paiement unique, en dinars',
    })
  }
  return options
}

/**
 * How a cabinet in this country pays: dinars through SATIM in Algeria, euros
 * through Mollie everywhere else — the rule the back end applies, so the page
 * never says one thing and charges another. Null until a country is chosen.
 */
export const railForCountry = (country?: string | null): PaymentRail | null =>
  country ? (isDinarCountry(country) ? 'dzd' : 'eur') : null

const unavailable = (name: string, where: string): CheckoutView => ({
  name,
  payable: true,
  hero: 'Choisissez votre mode de paiement.',
  formula: `Indisponible ${where}`,
  payment: null,
  total: 'Indisponible',
  other: null,
  totalLabel: 'Tarif',
  totalNote: null,
  terms: [
    `Cette offre n’est pas encore proposée ${where}. Choisissez un autre mode de paiement ou contactez l’équipe Qanoune.`,
  ],
  button: 'Indisponible',
  unavailable: true,
})

/** A paid offer before the country is chosen: it is what decides the price. */
const awaitingCountry = (name: string): CheckoutView => ({
  name,
  payable: true,
  hero: 'Choisissez votre pays pour régler votre offre.',
  formula: 'Selon votre pays',
  payment: null,
  total: '—',
  other: null,
  totalLabel: 'Total aujourd’hui',
  totalNote:
    'Choisissez votre pays d’exercice : il détermine la devise et le mode de paiement.',
  terms: [
    'Le montant et le mode de paiement dépendent de votre pays d’exercice : en dinars par SATIM en Algérie, en euros par Mollie partout ailleurs.',
    CGV_LINE,
  ],
  button: 'Payer',
})

export const checkoutView = (
  plan: Product,
  rail: PaymentRail | null,
): CheckoutView => {
  const name = planName(plan.slug, plan.displayName)

  if (plan.slug === 'plan-marhaba') {
    return {
      name,
      payable: false,
      hero: 'Trois mois offerts, sans paiement aujourd’hui.',
      formula: '3 mois offerts',
      payment: null,
      total: '0 €',
      other: '0 DZD',
      totalLabel: 'Total aujourd’hui',
      totalNote: 'Trois mois d’accès offerts à partir de la souscription.',
      terms: [
        'Accès offert pendant trois mois. Aucun montant n’est débité aujourd’hui.',
        'Gratuit pendant 3 mois, puis passage à un plan payant — ce n’est pas un plan gratuit permanent.',
      ],
      button: 'Continuer sans paiement',
    }
  }

  if (!isPayable(plan)) {
    return {
      name,
      payable: false,
      hero: 'Votre demande est étudiée par l’équipe Qanoune.',
      formula: 'Sur étude',
      payment: null,
      total: '0 €',
      other: '0 DZD',
      totalLabel: 'Total aujourd’hui',
      totalNote:
        'Votre profil est publié dans l’annuaire une fois vérifié par l’équipe.',
      terms: [
        'Aucun paiement n’est demandé à cette étape.',
        'Vous joignez votre carte d’identité et votre carte professionnelle juste après.',
        'Votre profil est publié dans l’annuaire une fois vérifié par l’équipe Qanoune.',
      ],
      button: 'Continuer',
    }
  }

  if (!rail) return awaitingCountry(name)

  if (rail === 'dzd') {
    if (!plan.priceDzd) return unavailable(name, 'en dinars')
    const term = dzdTerm(plan)
    const amount = dzd(plan) as string
    return {
      name,
      payable: true,
      hero: 'Choisissez votre mode de paiement.',
      formula: `Paiement unique · ${termWord(term)}`,
      payment: 'En une fois, en dinars (SATIM)',
      total: amount,
      other: eur(plan) ? `ou ${eur(plan)} / ${termWord(eurTerm(plan))}` : null,
      totalLabel: 'Total aujourd’hui',
      totalNote: `${termWord(term)} d’accès à partir de la souscription.`,
      terms: [
        `${amount} réglés en une fois pour ${termWord(
          term,
        )} d’accès à partir de la souscription.`,
        'Pas de prélèvement automatique : le renouvellement se fait à la main, et nous vous prévenons par e-mail avant l’échéance.',
        'Vous réglez en dinars sur la page de paiement sécurisée de la banque.',
        CGV_LINE,
      ],
      button: `Payer ${amount}`,
    }
  }

  if (!plan.price) return unavailable(name, 'en euros')
  const term = eurTerm(plan)
  const amount = eur(plan) as string
  const renews = Boolean(plan.isRecurring)
  return {
    name,
    payable: true,
    hero: 'Choisissez votre mode de paiement.',
    formula: renews ? `Renouvelée chaque ${termWord(term)}` : 'Paiement unique',
    payment: renews
      ? 'Prélèvement automatique (Mollie)'
      : 'En une fois (Mollie)',
    total: amount,
    other: dzd(plan) ? `ou ${dzd(plan)} / ${termWord(dzdTerm(plan))}` : null,
    totalLabel: renews ? 'Montant par échéance' : 'Total aujourd’hui',
    totalNote: renews
      ? `Puis le même montant chaque ${termWord(term)}.`
      : `${termWord(term)} d’accès à partir de la souscription.`,
    terms: [
      renews
        ? `${amount} prélevés automatiquement chaque ${termWord(
            term,
          )}, à la date anniversaire de la souscription.`
        : `${amount} réglés en une fois pour ${termWord(term)} d’accès.`,
      renews
        ? 'Le prélèvement repose sur une autorisation donnée au prestataire de paiement (Mollie) lors de ce premier paiement. Vous pouvez résilier à tout moment.'
        : 'Pas de renouvellement automatique dans cette offre.',
      'Vous réglez en euros sur la page de paiement sécurisée.',
      CGV_LINE,
    ],
    button: `Payer ${amount}`,
  }
}
