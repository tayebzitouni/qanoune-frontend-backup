/**
 * What the three professional plans say about themselves.
 *
 * Titles, positioning, benefits and wording come from the Qanoune Connect
 * design (data/plans.ts). The *prices* do not: they stay the catalogue's own
 * (api/planPricing), because the back end decides what is charged and in which
 * currency. The backend identifies the plans as plan-marhaba, plan-oustad and
 * plan-suits; the design calls them Access, Access Plus and Suits.
 */

export type PlanContent = {
  slug: string
  nom: string
  /** The design's label over the name: Bienvenue, Intermédiaire, Premium. */
  niveau: string
  accroche: string
  positionnement: string
  ruban: string
  vedette?: boolean
  intro?: string
  cible: string[]
  avantages: string[]
  conditions?: string[]
  note?: string
  cta: string
  /** Subject to validation by the team, not activated automatically. */
  surValidation?: boolean
  /** A sentence about the price that is not a figure (for a plan priced on study). */
  prixDetail?: string
}

export const PLAN_ORDER = ['plan-marhaba', 'plan-oustad', 'plan-suits'] as const

export const PLAN_CONTENT: Record<string, PlanContent> = {
  'plan-marhaba': {
    slug: 'plan-marhaba',
    nom: 'Access',
    niveau: 'Bienvenue',
    accroche: 'Gratuité pendant trois mois pour référencer votre activité.',
    positionnement:
      'Offre de découverte permettant aux professionnels de commencer à référencer leur activité sur Qanoune.com.',
    ruban: '3 mois offerts',
    cible: [
      'Professionnels qui découvrent la plateforme',
      'Cabinets souhaitant tester leur référencement en ligne',
    ],
    avantages: [
      'Création du profil professionnel',
      'Référencement dans l’annuaire Qanoune.com',
      'Présentation du cabinet ou de l’activité',
      'Domaines d’intervention',
      'Visibilité de base auprès des utilisateurs Qanoune.com',
    ],
    cta: 'Profiter des 3 mois offerts',
  },
  'plan-oustad': {
    slug: 'plan-oustad',
    nom: 'Access Plus',
    niveau: 'Intermédiaire',
    accroche:
      'Les outils, méthodes et ressources pour devenir un professionnel augmenté.',
    positionnement:
      'Pour les professionnels indépendants et les cabinets de petite et moyenne taille qui veulent mieux se positionner, développer leur clientèle et leur marque, moderniser leur pratique et gagner en efficacité, autonomie et liberté.',
    ruban: 'Populaire',
    vedette: true,
    intro: 'En plus des avantages du plan Access',
    cible: [
      'Professionnels indépendants',
      'Cabinets de petite et moyenne taille',
      'Professionnels en développement de clientèle et de marque',
      'Professionnels qui souhaitent adopter les outils LegalTech / IA',
    ],
    avantages: [
      'Visibilité renforcée sur Qanoune.com',
      'Des guides pour développer son positionnement professionnel',
      'Ressources pratiques : worksheets, guides et méthodes',
      'Découverte et prise en main d’outils LegalTech',
      'Accès à des ressources pour améliorer l’organisation et la productivité du cabinet',
      'Avantages négociés auprès des partenaires Qanoune',
      'Jusqu’à 40 % de réduction sur une sélection d’outils LegalTech référencés',
      'Jusqu’à 40 % de réduction sur les accès aux événements et workshops, modèles et contenus exclusifs',
    ],
    note: 'Possibilité d’accéder au plan Suits sous réserve d’éligibilité et de validation.',
    cta: 'Choisir Access Plus',
  },
  'plan-suits': {
    slug: 'plan-suits',
    nom: 'Suits',
    niveau: 'Premium',
    accroche:
      'Les outils et la visibilité premium, pour des profils sélectionnés et vérifiés.',
    prixDetail:
      'Conditions tarifaires communiquées lors de la validation du profil',
    positionnement:
      'Le plan Suits est réservé à des professionnels et cabinets expérimentés, vérifiés et disponibles, présentant un niveau de qualité et de performance correspondant aux standards de Qanoune.com.',
    ruban: 'Sélectif',
    intro: 'En plus des avantages des plans précédents',
    cible: [
      'Cabinets et professionnels expérimentés',
      'Profils vérifiés et disponibles pour la mise en relation par algorithme',
    ],
    avantages: [
      'Visibilité premium',
      'Positionnement renforcé dans l’annuaire',
      'Accès à des prospects qualifiés',
      'Fonctionnalités avancées',
      'Accès à des avantages négociés auprès des partenaires Qanoune',
      'Services, ressources et programmes réservés aux membres Suits',
    ],
    conditions: [
      'Ancienneté professionnelle',
      'Expérience et références professionnelles',
      'Vérification des informations communiquées',
      'Disponibilité et réactivité',
      'Respect des critères définis par Qanoune.com',
    ],
    note: 'Accès sous réserve d’éligibilité et de validation par l’équipe Qanoune.com.',
    cta: 'Vérifier mon éligibilité',
    surValidation: true,
  },
}

/** The design's name for a plan, or the catalogue's own when it has none. */
export const planName = (slug: string, fallback: string): string =>
  PLAN_CONTENT[slug]?.nom ?? fallback

/** Plans in the design's order: Access, Access Plus, Suits; others last. */
export const sortPlans = <T extends { slug: string; rank?: number }>(
  plans: T[],
): T[] =>
  [...plans].sort((a, b) => {
    const ia = (PLAN_ORDER as readonly string[]).indexOf(a.slug)
    const ib = (PLAN_ORDER as readonly string[]).indexOf(b.slug)
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    }
    return (a.rank ?? 0) - (b.rank ?? 0)
  })
