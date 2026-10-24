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
    id: 'besoin',
    label: 'Quel est votre besoin principal ?',
    help: 'Choisissez la matière la plus proche de votre situation.',
    options: [
      { id: 'famille', label: 'Famille et statut personnel' },
      { id: 'travail', label: 'Travail et protection sociale' },
      { id: 'immobilier', label: 'Immobilier et succession' },
      { id: 'entreprise', label: 'Entreprise et contrats' },
      { id: 'fiscalite', label: 'Fiscalité et comptabilité' },
      { id: 'autre', label: 'Autre besoin' },
    ],
  },
  {
    id: 'pays',
    label: 'Dans quel pays se situe votre dossier ?',
    help: 'Le pays détermine le droit applicable et les cabinets proposés.',
    options: [
      { id: 'algerie', label: 'Algérie' },
      { id: 'maroc', label: 'Maroc' },
      { id: 'tunisie', label: 'Tunisie' },
      { id: 'france', label: 'France' },
      { id: 'belgique', label: 'Belgique' },
      { id: 'autre', label: 'Autre pays' },
    ],
  },
  {
    id: 'professionnel',
    label: 'Quel professionnel recherchez-vous ?',
    help: 'Vous pouvez laisser Qanoune déterminer le bon interlocuteur.',
    options: [
      { id: 'avocat', label: 'Avocat' },
      { id: 'notaire', label: 'Notaire' },
      { id: 'huissier', label: 'Huissier de justice' },
      { id: 'comptable', label: 'Expert-comptable' },
      { id: 'indetermine', label: 'Je ne sais pas encore' },
    ],
  },
  {
    id: 'langue',
    label: 'Dans quelle(s) langue(s) souhaitez-vous échanger ?',
    help: 'Vous pouvez choisir plusieurs langues.',
    multiple: true,
    options: [
      { id: 'francais', label: 'Français' },
      { id: 'arabe', label: 'Arabe' },
      { id: 'anglais', label: 'Anglais' },
    ],
  },
  {
    id: 'urgence',
    label: 'Quel est votre niveau d’urgence ?',
    options: [
      { id: 'immediate', label: 'Dès que possible' },
      { id: 'semaine', label: 'Dans la semaine' },
      { id: 'mois', label: 'Dans le mois' },
      { id: 'information', label: 'Je me renseigne' },
    ],
  },
  {
    id: 'budget',
    label: 'Quel budget envisagez-vous pour la prestation du cabinet ?',
    help: "Le prix de l'E-Orientation est fixe, quel que soit le budget.",
    options: [
      { id: 'moins-500', label: 'Moins de 500 €' },
      { id: '500-1500', label: 'De 500 € à 1 500 €' },
      { id: 'plus-1500', label: 'Plus de 1 500 €' },
      { id: 'a-definir', label: 'À définir avec le cabinet' },
    ],
  },
  {
    id: 'priorite',
    label: 'Qu’est-ce qui compte le plus pour vous ?',
    options: [
      { id: 'rapidite', label: 'La rapidité' },
      { id: 'experience', label: 'L’expérience du cabinet' },
      { id: 'proximite', label: 'La proximité' },
      { id: 'prix', label: 'Le budget' },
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
