import { Product } from '@/api/models/product'
import {
  groupThousands,
  isDinarCountry,
  planPriceParts,
  termWord,
} from '@/api/planPricing'
import { planName } from '@/components/Adhesion/plans'

/*
 * What the payment page says about an offer, for the country the professional
 * picked.
 *
 * Everything money-related is read from the plan, so an edit in the admin shows
 * here at once, and what the page says always matches what the back end then
 * charges: dinars through SATIM in Algeria (paid once, renewed by hand), euros
 * through Mollie elsewhere (renewed automatically when the plan renews).
 */

/** The Access trial is free whatever its row says; a plan with no price is free. */
export const isPayable = (plan: Product): boolean =>
  plan.slug !== 'plan-marhaba' && Boolean(plan.price || plan.priceDzd)

export type CheckoutView = {
  name: string
  payable: boolean
  /** "3 mois offerts", "Paiement unique", "Mensuelle"… */
  formula: string
  /** How it is paid, for the summary; null when nothing is paid. */
  payment: string | null
  /** The headline amount, "35 € / mois"; null until it can be said. */
  total: string | null
  /** "Total aujourd’hui", or "Montant par mois" for a renewing plan. */
  totalLabel: string
  terms: string[]
  button: string
  /** Priced on no rail this country can pay with: the page says so and does not charge. */
  unavailable?: boolean
}

const CGV_LINE =
  'Les modalités de résiliation et de rétractation figurent dans les conditions générales de vente.'

export const checkoutView = (
  plan: Product,
  country?: string | null,
): CheckoutView => {
  const name = planName(plan.slug, plan.displayName)

  if (plan.slug === 'plan-marhaba') {
    return {
      name,
      payable: false,
      formula: '3 mois offerts',
      payment: null,
      total: null,
      totalLabel: 'Total aujourd’hui',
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
      formula: 'Sur étude',
      payment: null,
      total: null,
      totalLabel: 'Total aujourd’hui',
      terms: [
        'Aucun paiement n’est demandé à cette étape.',
        'Vous joignez votre carte d’identité et votre carte professionnelle à l’étape suivante.',
        'Votre profil est publié dans l’annuaire une fois vérifié par l’équipe Qanoune.',
      ],
      button: 'Continuer',
    }
  }

  const known = Boolean(country)
  const dinars = isDinarCountry(country)

  if (known && dinars && plan.priceDzd) {
    const term = plan.termDaysDzd || plan.termDays || 365
    const amount = `${groupThousands(plan.priceDzd)} DZD`
    return {
      name,
      payable: true,
      formula: `Paiement unique · ${termWord(term)}`,
      payment: 'En une fois, en dinars (SATIM)',
      total: amount,
      totalLabel: 'Total aujourd’hui',
      terms: [
        `${amount} réglés en une fois pour ${termWord(
          term,
        )} d’accès à partir de la souscription.`,
        'Pas de prélèvement automatique : le renouvellement se fait à la main, et nous vous prévenons par e-mail avant l’échéance.',
        'Vous réglez en dinars sur la page de paiement sécurisée de la banque ; aucune donnée bancaire n’est saisie sur Qanoune.',
        CGV_LINE,
      ],
      button: `Payer ${amount}`,
    }
  }

  if (known && !dinars && plan.price) {
    const term = plan.termDays || 365
    const amount = `${groupThousands(plan.price)} €`
    const renews = Boolean(plan.isRecurring)
    return {
      name,
      payable: true,
      formula: renews
        ? `Renouvelée chaque ${termWord(term)}`
        : 'Paiement unique',
      payment: renews
        ? 'Prélèvement automatique (Mollie)'
        : 'En une fois (Mollie)',
      total: `${amount} / ${termWord(term)}`,
      totalLabel: renews ? 'Montant par échéance' : 'Total aujourd’hui',
      terms: [
        renews
          ? `${amount} prélevés automatiquement chaque ${termWord(
              term,
            )}, à la date anniversaire de la souscription.`
          : `${amount} réglés en une fois pour ${termWord(term)} d’accès.`,
        renews
          ? 'Le prélèvement repose sur une autorisation donnée au prestataire de paiement (Mollie) lors de ce premier paiement. Vous pouvez résilier à tout moment.'
          : 'Pas de renouvellement automatique dans cette offre.',
        'Vous réglez en euros sur la page de paiement sécurisée ; aucune donnée bancaire n’est saisie sur Qanoune.',
        CGV_LINE,
      ],
      button: `Payer ${amount}`,
    }
  }

  if (known && dinars) {
    return {
      name,
      payable: true,
      formula: 'Indisponible en dinars',
      payment: null,
      total: null,
      totalLabel: 'Tarif',
      terms: [
        'Cette offre n’est pas encore proposée en dinars. Contactez l’équipe Qanoune pour la souscrire.',
      ],
      button: 'Indisponible',
      unavailable: true,
    }
  }

  // The country is not chosen yet, or the plan has no price on its rail: say what
  // the plan costs and ask for the country, rather than guess a rail.
  return {
    name,
    payable: true,
    formula: 'Selon votre pays',
    payment: null,
    total: planPriceParts(plan).join(' · '),
    totalLabel: 'Tarif',
    terms: [
      'Le montant et le mode de paiement dépendent de votre pays d’exercice : dinars (SATIM) en Algérie, euros (Mollie) ailleurs.',
      CGV_LINE,
    ],
    button: 'Payer',
  }
}
