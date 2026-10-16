import { AdminAccount, AdminSubscription } from '@/api/admin.api'
import { Tone } from '@/components/Lv/ui'

/** The subscription that counts today: an active one, else the latest. */
export const currentSubscription = (
  account: Pick<AdminAccount, 'planSubscriptions'>,
): AdminSubscription | null => {
  const all = account.planSubscriptions ?? []
  return all.find((item) => item.status === 'succeed') ?? all[0] ?? null
}

export const planLabel = (account: AdminAccount): string =>
  currentSubscription(account)?.plan?.displayName ?? 'Sans offre'

export type CabinetStatus = {
  label: string
  tone: Tone
  key: 'suspended' | 'pending' | 'active'
}

/**
 * Where a cabinet stands. Suspended wins over everything: such an account
 * cannot sign in and is withdrawn from the annuaire whatever else is true.
 */
export const cabinetStatus = (account: AdminAccount): CabinetStatus => {
  if (!account.isActivated) {
    return { key: 'suspended', label: 'Suspendu', tone: 'danger' }
  }
  return account.isConfirmed
    ? { key: 'active', label: 'Actif', tone: 'success' }
    : { key: 'pending', label: 'À valider', tone: 'warn' }
}

export const documentsStatus = (
  account: Pick<AdminAccount, 'cardId' | 'cardPro'>,
): { label: string; tone: Tone } => {
  const provided = [account.cardId, account.cardPro].filter(Boolean).length
  if (provided === 2) return { label: 'Documents fournis', tone: 'success' }
  if (provided === 1) return { label: 'Documents incomplets', tone: 'warn' }
  return { label: 'Aucun document', tone: 'muted' }
}

export const placeOf = (account: AdminAccount): string =>
  [account.addresses?.[0]?.city, account.addresses?.[0]?.country]
    .filter(Boolean)
    .join(', ')
