import { Product } from '@/api/models/product'

export type OrientationOption = {
  id: string
  label: string
}

export type OrientationQuestion = {
  id: string
  label: string
  help?: string
  multiple?: boolean
  /** Text of the button that closes a multiple-choice question. */
  validateLabel?: string
  /**
   * False for the answers that say how the client wants to be served (urgency,
   * budget) rather than what a professional is: they go into the summary the
   * client sends, but they are not matched against a profile.
   */
  matched?: boolean
  options: OrientationOption[]
}

/**
 * Safe preview copy used until the catalogue has questionnaire groups.
 *
 * The live source is the existing, admin-managed plan catalogue. A plan group
 * named `Question: <question>` is exposed by `/plans/client`; every feature in
 * that group becomes one answer. This keeps the UI data-driven without adding
 * browser storage or inventing a second source of truth.
 */
export const DEFAULT_ORIENTATION_QUESTIONS: OrientationQuestion[] = [
  {
    id: 'matiere',
    label: 'Quel est le domaine de votre problème ?',
    options: [
      { id: 'famille', label: 'Droit de la famille' },
      { id: 'travail', label: 'Droit du travail' },
      { id: 'affaires', label: 'Droit des affaires' },
      { id: 'immobilier', label: 'Droit immobilier' },
      { id: 'succession', label: 'Succession' },
      { id: 'fiscalite', label: 'Fiscalité' },
      { id: 'recouvrement', label: 'Recouvrement' },
      { id: 'etrangers', label: 'Droit des étrangers' },
    ],
  },
  {
    id: 'pays',
    label: 'Dans quel pays votre dossier doit-il être traité ?',
    options: [
      { id: 'algerie', label: 'Algérie' },
      { id: 'tunisie', label: 'Tunisie' },
      { id: 'maroc', label: 'Maroc' },
      { id: 'france', label: 'France' },
      { id: 'belgique', label: 'Belgique' },
    ],
  },
  {
    id: 'profession',
    label: 'Quel type de professionnel recherchez-vous ?',
    options: [
      { id: 'avocat', label: 'Avocat' },
      { id: 'notaire', label: 'Notaire' },
      { id: 'huissier', label: 'Huissier' },
      { id: 'comptable', label: 'Expert-comptable' },
    ],
  },
  {
    id: 'langue',
    label: 'Dans quelle(s) langue(s) préférez-vous échanger ?',
    help: 'Vous pouvez en cocher plusieurs.',
    multiple: true,
    validateLabel: 'Valider mes langues',
    options: [
      { id: 'francais', label: 'Français' },
      { id: 'arabe', label: 'Arabe' },
      { id: 'anglais', label: 'Anglais' },
      { id: 'amazigh', label: 'Amazigh' },
    ],
  },
  {
    id: 'urgence',
    label: 'Quel est le degré d’urgence ?',
    matched: false,
    options: [
      { id: 'sous-24h', label: 'Sous 24 h' },
      { id: 'semaine', label: 'Cette semaine' },
      { id: 'mois', label: 'Ce mois-ci' },
      { id: 'aucune', label: 'Pas d’urgence' },
    ],
  },
  {
    id: 'budget',
    label: 'Quelle est votre approche budgétaire ?',
    matched: false,
    options: [
      { id: 'economique', label: 'Le plus économique' },
      { id: 'exigeant', label: 'Je mets le prix, je suis exigeant' },
    ],
  },
  {
    id: 'tradeoff',
    label: 'On ne peut rarement avoir les deux. Vous privilégiez quoi ?',
    matched: false,
    options: [
      {
        id: 'rapidite',
        label: 'Disponible rapidement, même si le budget est plus élevé',
      },
      {
        id: 'budget',
        label: 'Budget abordable, même si la disponibilité est plus éloignée',
      },
    ],
  },
]

const QUESTION_PREFIX = /^(?:question|q)(\s+multiple)?\s*[:\-–]\s*(.+)$/i

export const questionsFromProduct = (
  product?: Product,
): OrientationQuestion[] => {
  const groups = new Map<string, OrientationQuestion>()

  product?.features?.forEach((feature, index) => {
    const category = feature.category?.trim() || ''
    const match = category.match(QUESTION_PREFIX)
    if (!match?.[2] || !feature.displayName?.trim()) return

    const label = match[2].trim()
    const id = `catalogue-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    const question = groups.get(category) || {
      id,
      label,
      ...(match[1] ? { multiple: true } : {}),
      options: [],
    }
    question.options.push({
      id: feature.id || `${id}-${index}`,
      label: feature.displayName.trim(),
    })
    groups.set(category, question)
  })

  const configured = Array.from(groups.values()).filter(
    (question) => question.options.length >= 2,
  )
  return configured.length ? configured : DEFAULT_ORIENTATION_QUESTIONS
}

export const orientationSummary = (
  questions: OrientationQuestion[],
  answers: Record<string, string>,
): string =>
  [
    'Réponses au questionnaire E-Orientation :',
    ...questions.map((question) => {
      const labels = (answers[question.id] || '')
        .split(',')
        .filter(Boolean)
        .map(
          (id) =>
            question.options.find((candidate) => candidate.id === id)?.label,
        )
        .filter(Boolean)
      return `- ${question.label} ${labels.join(', ') || 'Non renseigné'}`
    }),
  ]
    .join('\n')
    .slice(0, 1000)
