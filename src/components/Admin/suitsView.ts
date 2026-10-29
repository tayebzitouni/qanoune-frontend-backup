import { Tone } from '@/components/Lv/ui'

/*
 * The team's view of a Suits request: what each status is called and how it is
 * shown, and the facts the cabinet gave, in words. Kept apart from the page so
 * the wording can be checked without rendering anything.
 */

export type SuitsRequestStatus =
  | 'requested'
  | 'meeting_done'
  | 'accepted'
  | 'payment_sent'
  | 'paid'
  | 'refused'

export type AdminSuitsRequest = {
  id: string
  status: SuitsRequestStatus
  meetingAt: string | null
  meetingLink: string | null
  answers: Record<string, unknown>
  adminNotes: string | null
  amount: number | null
  currency: string | null
  termDays: number | null
  /** The meeting link was generated (Google Meet), not typed by the team. */
  meetingLinkGenerated: boolean
  meetingSyncStatus?: string | null
  meetingSyncError?: string | null
  /** The cabinet can sign in: the team has opened its account. */
  accessGranted: boolean
  /** Paid, so the account can be opened. */
  canGrantAccess: boolean
  decidedAt: string | null
  paymentLinkSentAt: string | null
  createdAt: string
  updatedAt: string
  cabinet: {
    id: string
    name: string
    cabinetName: string | null
    profession: string | null
    email: string | null
    phone: string | null
    country: string | null
    city: string | null
    emailConfirmed: boolean
    validated: boolean
    hasIdentityCard: boolean
    hasProfessionalCard: boolean
  } | null
}

export const SUITS_STATUS_LABELS: Record<SuitsRequestStatus, string> = {
  requested: 'Rendez-vous réservé',
  meeting_done: 'Rendez-vous effectué',
  accepted: 'Acceptée',
  payment_sent: 'Lien de paiement envoyé',
  paid: 'Payée',
  refused: 'Refusée',
}

export const suitsStatusLabel = (status: string): string =>
  SUITS_STATUS_LABELS[status as SuitsRequestStatus] ?? status

export const suitsStatusTone = (status: string): Tone => {
  switch (status) {
    case 'requested':
      return 'warn'
    case 'meeting_done':
    case 'accepted':
      return 'info'
    case 'payment_sent':
      return 'warn'
    case 'paid':
      return 'success'
    case 'refused':
      return 'danger'
    default:
      return 'muted'
  }
}

/** What the team can set by hand, in the order of a request's life. */
export const TEAM_CHOICES: [SuitsRequestStatus, string][] = [
  ['requested', 'Rendez-vous réservé'],
  ['meeting_done', 'Rendez-vous effectué'],
  ['accepted', 'Acceptée'],
  ['refused', 'Refusée'],
]

/** "ma. 3 nov. 2026, 09:30 (heure d’Alger)": the meeting, in the team's zone. */
export const meetingText = (iso: string | null): string =>
  iso
    ? `${new Intl.DateTimeFormat('fr-FR', {
        timeZone: 'Africa/Algiers',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso))} (heure d’Alger)`
    : 'Pas de rendez-vous'

const LABELS: Record<string, string> = {
  yearsExperience: 'Années d’expérience',
  cabinetSize: 'Taille du cabinet',
  digitalised: 'Cabinet digitalisé',
  onlinePresence: 'Présence en ligne',
  skills: 'Compétences principales',
  seniority: 'Ancienneté professionnelle',
  availability: 'Disponibilité',
  competences: 'Compétences clés affichées',
  languages: 'Langues de travail',
  website: 'Site web',
  linkedin: 'LinkedIn',
  otherNetworks: 'Autres réseaux',
  references: 'Références et expérience',
  domains: 'Domaines d’intervention',
  verification: 'Éléments de vérification',
  certified: 'Exactitude certifiée par le cabinet',
}

/** What the cabinet said, as label / value pairs in a fixed order, empty ones left out. */
export const answerRows = (
  answers: Record<string, unknown>,
): { label: string; value: string }[] =>
  Object.keys(LABELS)
    .filter((key) => answers[key] !== undefined && answers[key] !== '')
    .map((key) => {
      const raw = answers[key]
      const value = Array.isArray(raw)
        ? raw.join(', ')
        : typeof raw === 'boolean'
          ? raw
            ? 'Oui'
            : 'Non'
          : String(raw)
      return { label: LABELS[key], value }
    })
    .filter((row) => row.value.length > 0)

/** The currency the payment will be in, from the cabinet's country: dinars in Algeria. */
export const currencyFor = (country: string | null): 'EUR' | 'DZD' =>
  country &&
  ['algerie', 'algeria', 'dz', 'dza'].includes(
    country.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase(),
  )
    ? 'DZD'
    : 'EUR'
