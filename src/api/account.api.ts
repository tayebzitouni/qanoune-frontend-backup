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

  /** Send (or send again) the message that confirms the e-mail address. */
  sendEmailConfirmation: async (): Promise<void> => {
    const res = await fetch('/api/account/verify-email', { method: 'POST' })
    if (!res.ok) {
      const message = await messageFrom(
        res,
        'Le message n’a pas pu être envoyé',
      )
      // Confirmed in the meantime: nothing to send, and not a failure.
      if (/already confirmed/i.test(message)) return
      throw new AccountError(message, res.status)
    }
  },

  /**
   * Confirm the signed-in person's address from the six-digit code in the
   * message. Refuses with the server's own words (wrong, expired, too many tries).
   */
  verifyEmailCode: async (code: string): Promise<void> => {
    const res = await fetch('/api/account/verify-email-code', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    })
    if (!res.ok) {
      throw new AccountError(
        await messageFrom(res, 'Ce code n’a pas pu être vérifié'),
        res.status,
      )
    }
  },

  /** Whether the signed-in person has confirmed their e-mail address. */
  isEmailConfirmed: async (): Promise<boolean> => {
    const res = await fetch('/api/account/verify-email')
    if (!res.ok) return false
    const data = (await res.json()) as { confirmed?: boolean }
    return data.confirmed === true
  },

  /** Confirm an address from the link in the message; no session needed. */
  confirmEmail: async (
    token: string,
  ): Promise<{ accountType: string | null }> => {
    const res = await fetch('/api/account/confirm-email', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    if (!res.ok) {
      throw new AccountError(
        await messageFrom(res, 'Ce lien n’est plus valable'),
        res.status,
      )
    }
    const data = (await res.json()) as { accountType?: string | null }
    return { accountType: data.accountType ?? null }
  },

  /** Open the real hosted checkout for an upgrade or downgrade. */
  changePlan: async (
    planId: string,
    period?: 'monthly' | 'annual',
  ): Promise<string> => {
    const res = await fetch('/api/account/subscription', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ planId, ...(period ? { period } : {}) }),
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
