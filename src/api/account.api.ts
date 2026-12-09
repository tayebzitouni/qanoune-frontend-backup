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

const collectFrench = (body: unknown): string[] => {
  if (body == null) return []
  if (typeof body === 'string') {
    const trimmed = body.trim()
    if (!trimmed) return []
    try {
      return collectFrench(JSON.parse(trimmed))
    } catch {
      const found: string[] = []
      const pattern = /"fr"\s*:\s*"((?:\\.|[^"\\])*)"/g
      let match = pattern.exec(trimmed)
      while (match) {
        found.push(JSON.parse(`"${match[1]}"`) as string)
        match = pattern.exec(trimmed)
      }
      if (found.length) return found
      return trimmed.length < 400 ? [trimmed] : []
    }
  }
  if (Array.isArray(body)) return body.flatMap(collectFrench)
  if (typeof body === 'object') {
    const record = body as Record<string, unknown>
    if (typeof record.fr === 'string' && record.fr.trim()) return [record.fr]
    if (typeof record.en === 'string' && record.en.trim()) return [record.en]
    if ('message' in record) return collectFrench(record.message)
  }
  return []
}

/**
 * The sentence a cabinet should read.
 *
 * Validation answers are JSON `{ fr, en }`, sometimes several of them joined
 * into one string, and sometimes that object is the whole body (no `message`
 * field). A missing `message` used to fall back to a generic sentence, so the
 * cabinet could not tell which field to correct.
 */
export const frenchErrorMessage = (body: unknown, fallback: string): string => {
  const parts = collectFrench(body)
    .map((part) => part.trim())
    .filter(Boolean)
  if (!parts.length) return fallback
  const unique: string[] = []
  parts.forEach((part) => {
    if (!unique.includes(part)) unique.push(part)
  })
  return unique.join(' ')
}

const messageFrom = async (
  res: Response,
  fallback: string,
): Promise<string> => {
  try {
    return frenchErrorMessage(await res.text(), fallback)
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
    payCurrency?: 'EUR' | 'DZD',
  ): Promise<string> => {
    const res = await fetch('/api/account/subscription', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        planId,
        ...(period ? { period } : {}),
        ...(payCurrency ? { payCurrency } : {}),
      }),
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
