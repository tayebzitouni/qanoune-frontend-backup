import type {
  ClientKind,
  ClientSegment,
  ClientSegmentCounts,
} from '@/api/admin.api'
import { Tone } from '@/components/Lv/ui'
import { statusLabel } from '@/components/Space/format'

/** The tone a status is shown in, across every admin list. */
export const statusTone = (status: string): Tone => {
  switch (status) {
    case 'confirmed':
    case 'completed':
    case 'paid':
    case 'succeed':
      return 'success'
    case 'pending':
    case 'pending_payment':
    case 'awaiting_slot':
      return 'warn'
    case 'cancelled':
    case 'canceled':
    case 'expired':
    case 'failed':
    case 'payment_failed':
    case 'refunded':
      return 'danger'
    default:
      return 'muted'
  }
}

export { statusLabel }

/** What a client is, for the clients list: the strongest thing they bought. */
export const CLIENT_KINDS: Record<ClientKind, { label: string; tone: Tone }> = {
  subscribed: { label: 'Abonné', tone: 'success' },
  orientation: { label: 'E-Orientation', tone: 'info' },
  consultation: { label: 'Consultation seule', tone: 'warn' },
  none: { label: 'Aucun achat', tone: 'muted' },
}

/** The filter chips of the clients list, in the order they are shown. */
export const CLIENT_SEGMENT_OPTIONS: {
  value: ClientSegment
  label: string
  count: keyof ClientSegmentCounts
}[] = [
  { value: '', label: 'Tous', count: 'all' },
  { value: 'subscribed', label: 'Avec abonnement', count: 'subscribed' },
  { value: 'unsubscribed', label: 'Sans abonnement', count: 'unsubscribed' },
  {
    value: 'consultation',
    label: 'Consultation seule',
    count: 'consultation',
  },
  {
    value: 'orientation',
    label: 'E-Orientation payée',
    count: 'orientation',
  },
]

export const GATEWAYS: Record<string, string> = {
  satim: 'SATIM',
  mollie: 'Mollie',
  stripe: 'Stripe',
}

export const gatewayName = (gateway: string): string =>
  GATEWAYS[gateway] ?? gateway

export const KIND_LABELS: Record<string, string> = {
  appointment: 'Consultation',
  subscription: 'Abonnement',
  other: 'Autre',
}

/** First letter up, the rest as written: "oct." → "Oct.". */
export const upperFirst = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1)
