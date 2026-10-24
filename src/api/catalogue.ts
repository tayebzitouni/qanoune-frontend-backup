import {
  CONSULTATION,
  FORFAITS,
  ORIENTATION,
  Forfait,
  Service,
} from '@/components/EServices/data'

import { groupThousands, termWord } from './planPricing'

/**
 * The prices of the services, as the data holds them.
 *
 * The marketing copy of the service pages (what each offer includes, its
 * wording) is static; its *prices* are not. They are read from the plan rows and
 * the consultation tariff — the very figures checkout charges and the admin
 * edits — and laid over the copy, so changing a price in the back office changes
 * every page that shows it. Until the figures arrive (or if they cannot be
 * read) the copy keeps its own, which are the same numbers.
 */

export type Figure = {
  eur: number
  dzd: number | null
  termDays?: number | null
}

export type CatalogueKey =
  | 'consultation'
  | 'orientation'
  | 'perso'
  | 'start'
  | 'business'

export type CatalogueFigures = Partial<Record<CatalogueKey, Figure>>

type PlanRow = {
  slug?: string
  name?: string
  price?: number
  priceDzd?: number | null
  termDays?: number | null
}

type ConsultationRow = {
  /** Minor units, euros. */
  priceAmount?: number
  /** Minor units, dinars. */
  priceAmountDzd?: number | null
}

const PLAN_KEYS: Record<string, CatalogueKey> = {
  'e-orientation': 'orientation',
  'abonnement-particulier': 'perso',
  'abonnement-start-up': 'start',
  'abonnement-entreprises-pme-mpi-tpe': 'business',
}

/** The figures out of the plan rows and the platform consultation. */
export const figuresFrom = (
  plans: PlanRow[],
  consultation: ConsultationRow | null,
): CatalogueFigures => {
  const figures: CatalogueFigures = {}
  plans.forEach((plan) => {
    const key = PLAN_KEYS[plan.slug ?? plan.name ?? '']
    if (!key || !plan.price) return
    figures[key] = {
      eur: plan.price,
      dzd: plan.priceDzd ? plan.priceDzd : null,
      termDays: plan.termDays ?? null,
    }
  })
  if (consultation?.priceAmount) {
    figures.consultation = {
      eur: consultation.priceAmount / 100,
      dzd: consultation.priceAmountDzd
        ? consultation.priceAmountDzd / 100
        : null,
    }
  }
  return figures
}

const fmtNumber = (value: number): string =>
  Number.isInteger(value)
    ? groupThousands(value)
    : value.toLocaleString('fr-FR', { minimumFractionDigits: 2 })

export const eurLabel = (value: number): string => `${fmtNumber(value)} €`
export const dzdLabel = (value: number): string => `${fmtNumber(value)} DZD`

const priced = (service: Service, figure?: Figure): Service => {
  if (!figure) return service
  const before = service.prix
  const next = eurLabel(figure.eur)
  return {
    ...service,
    prix: next,
    prixLocal: figure.dzd ? dzdLabel(figure.dzd) : undefined,
    // The copy quotes its own price in running text; keep it in step.
    baseline: service.baseline.split(before).join(next),
    delai: service.delai.split(before).join(next),
  }
}

const forfait = (plan: Forfait, figure?: Figure): Forfait => {
  if (!figure) return plan
  return {
    ...plan,
    prix: eurLabel(figure.eur),
    prixLocal: figure.dzd ? dzdLabel(figure.dzd) : '',
    periode: figure.termDays
      ? `par ${termWord(figure.termDays)}`
      : plan.periode,
  }
}

export type Catalogue = {
  figures: CatalogueFigures
  consultation: Service
  orientation: Service
  forfaits: Forfait[]
}

const FORFAIT_KEYS: Record<string, CatalogueKey> = {
  perso: 'perso',
  start: 'start',
  business: 'business',
}

/** The static copy with the live prices laid over it. */
export const applyFigures = (figures: CatalogueFigures): Catalogue => ({
  figures,
  consultation: priced(CONSULTATION, figures.consultation),
  orientation: priced(ORIENTATION, figures.orientation),
  forfaits: FORFAITS.map((plan) =>
    forfait(plan, figures[FORFAIT_KEYS[plan.slug]]),
  ),
})

/** What the pages show before (or without) live figures: the copy's own. */
export const DEFAULT_CATALOGUE: Catalogue = applyFigures({})
