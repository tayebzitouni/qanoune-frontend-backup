/** Shared wording and formatting for the client and cabinet spaces. */

export const STATUS_LABELS: Record<string, string> = {
  pending_payment: 'Paiement en attente',
  confirmed: 'Confirmé',
  completed: 'Terminé',
  cancelled: 'Annulé',
  expired: 'Expiré',
  payment_failed: 'Paiement échoué',
  refunded: 'Remboursé',
  pending: 'En attente',
  paid: 'Payé',
  failed: 'Échec',
  succeed: 'Actif',
  canceled: 'Annulé',
}

export const statusLabel = (status: string): string =>
  STATUS_LABELS[status] ?? status.replace(/_/g, ' ')

export const GATEWAY_LABELS: Record<string, string> = {
  satim: 'Carte CIB / Edahabia',
  mollie: 'Carte bancaire',
  stripe: 'Carte bancaire',
}

export const frenchDate = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—'

export const frenchDateTime = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

/** `amount` is in major units already. */
export const money = (amount?: number | null, currency = 'EUR'): string => {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return '—'
  }
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(
    amount,
  )} ${currency}`
}

/** `{ EUR: 120, DZD: 8000 }` → "120 EUR · 8 000 DZD". */
export const moneyTotals = (totals: Record<string, number> = {}): string => {
  const entries = Object.entries(totals).filter(([, value]) => value)
  return entries.length
    ? entries.map(([currency, value]) => money(value, currency)).join(' · ')
    : '—'
}

export const WEEK_DAYS = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
]

/** The last `count` calendar months, oldest first, as { key, label }. */
export const lastMonths = (
  count: number,
  now: Date = new Date(),
): { key: string; label: string }[] =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (count - 1 - index),
      1,
    )
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleDateString('fr-FR', { month: 'short' }),
    }
  })

/** `2026-10` for an ISO instant, in local time. */
export const monthKey = (value: string): string => {
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}
