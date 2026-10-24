import { UpdateAccountPayload } from '@/components/EspacePro/profileMapping'

import { ProAccount } from './models/proAccount'

/**
 * The signed-in professional's own account.
 *
 * Goes through /api/account, which fills in the pro's own account id from their
 * session — the page never names an id, by design (see the proxy). The token is
 * httpOnly, so this cannot call the back end directly.
 */

export class AccountError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AccountError'
    this.status = status
  }
}

const messageFrom = async (
  res: Response,
  fallback: string,
): Promise<string> => {
  try {
    const data = await res.json()
    const raw =
      typeof data === 'string' ? data : (data as { message?: string }).message
    if (!raw) return fallback
    try {
      const parsed = JSON.parse(raw)
      return parsed.fr || parsed.en || fallback
    } catch {
      return typeof raw === 'string' && raw.length < 200 ? raw : fallback
    }
  } catch {
    return fallback
  }
}

const AccountAPI = {
  /** The pro's own account, or a refusal if their session has lapsed. */
  getMine: async (): Promise<ProAccount> => {
    const res = await fetch('/api/account')
    if (!res.ok) {
      throw new AccountError(
        await messageFrom(res, 'Impossible de charger votre profil'),
        res.status,
      )
    }
    return (await res.json()) as ProAccount
  },

  /** Save the text fields. Returns the account as the back end left it. */
  updateMine: async (payload: UpdateAccountPayload): Promise<ProAccount> => {
    const res = await fetch('/api/account', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      throw new AccountError(
        await messageFrom(res, 'Votre profil n’a pas pu être enregistré'),
        res.status,
      )
    }
    return (await res.json()) as ProAccount
  },

  /** Open the real hosted checkout for an upgrade or downgrade. */
  changePlan: async (
    planId: string,
    billingPeriod?: 'annuel' | 'mensuel',
  ): Promise<string> => {
    const res = await fetch('/api/account/subscription', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ planId, billingPeriod }),
    })
    if (!res.ok) {
      throw new AccountError(
        await messageFrom(res, 'Impossible de préparer le paiement'),
        res.status,
      )
    }
    const data = (await res.json()) as { checkoutUrl?: string }
    if (!data.checkoutUrl) {
      throw new AccountError('Le paiement sécurisé est indisponible', 503)
    }
    return data.checkoutUrl
  },
}

export default AccountAPI
