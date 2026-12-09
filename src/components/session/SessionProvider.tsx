import { useRouter } from 'next/router'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { Session } from '@/api/models/session'

/**
 * Who is signed in, for the whole site.
 *
 * The token itself is never here — it lives in an httpOnly cookie the browser
 * cannot read. This holds only what the interface needs to show, and the
 * calls that change it.
 */

type SessionState = {
  /**
   * The signed-in person. A sign-up that has not confirmed its e-mail address is
   * NOT here: until the code is accepted the site behaves as if nobody was signed
   * in (no account in the header, no space).
   */
  session: Session | null
  /** The sign-up that is still waiting for its e-mail code, if there is one. */
  pending: Session | null
  /** Reads the session again (after the e-mail was confirmed, say). */
  refresh: () => Promise<Session | null>
  /** True until the first `/api/session/me` answers, so the header can wait. */
  loading: boolean
  signIn: (email: string, password: string) => Promise<Session>
  /**
   * "Continuer avec Google": signs in (or opens a client account) from Google's token.
   * With `createIfMissing: false` (the login page) an address with no account is
   * refused with a `GoogleNoAccountError` instead of opening one.
   */
  signInWithGoogle: (
    credential: string,
    intendedPlan?: string,
    options?: { createIfMissing?: boolean; rejectExisting?: boolean },
  ) => Promise<Session>
  signOut: () => Promise<void>
  /**
   * An unpaid subscription sign-up that was walked away from is cancelled (account
   * and e-mail released) and the session ends: the site then sees nobody. Resolves
   * whether anything was cancelled.
   */
  abandonUnpaid: () => Promise<boolean>
}

const SessionContext = createContext<SessionState | null>(null)

/** Last-resort line when Google fails without a clear server reason. */
export const GOOGLE_SIGNIN_FALLBACK =
  'Impossible de continuer avec Google pour le moment. Réessayez, ou utilisez votre e-mail.'

/** Google proved an address that has no account here (the login page asked not to open one). */
export class GoogleNoAccountError extends Error {
  email: string

  constructor(message: string, email: string) {
    super(message)
    this.name = 'GoogleNoAccountError'
    this.email = email
  }
}

/** Sign-up asked Google not to open a second account for an address that already has one. */
export class GoogleAccountExistsError extends Error {
  email: string

  constructor(message: string, email: string) {
    super(message)
    this.name = 'GoogleAccountExistsError'
    this.email = email
  }
}

const accountExistsMessage = (email?: string): string =>
  email
    ? `Un compte existe déjà avec l’adresse ${email}. Changez d’e-mail ou connectez-vous.`
    : 'Un compte existe déjà avec cette adresse e-mail. Changez d’e-mail ou connectez-vous.'

/** Pull fr / code / email out of the several shapes /api/session/google can return. */
const readGoogleFailure = (
  body: unknown,
): { message: string; code: string; email: string } => {
  let detail: Record<string, unknown> | null = null
  if (typeof body === 'string') {
    try {
      detail = JSON.parse(body) as Record<string, unknown>
    } catch {
      return { message: body || GOOGLE_SIGNIN_FALLBACK, code: '', email: '' }
    }
  } else if (body && typeof body === 'object') {
    detail = body as Record<string, unknown>
    if (typeof detail.message === 'string') {
      try {
        const nested = JSON.parse(detail.message) as Record<string, unknown>
        if (nested && typeof nested === 'object') {
          detail = { ...detail, ...nested }
        }
      } catch {
        // Plain French in `message` — keep it.
      }
    }
  }
  const code = typeof detail?.code === 'string' ? detail.code : ''
  const email = typeof detail?.email === 'string' ? detail.email : ''
  const message =
    (typeof detail?.fr === 'string' && detail.fr) ||
    (typeof detail?.message === 'string' && detail.message) ||
    (code === 'GOOGLE_ACCOUNT_EXISTS' ? accountExistsMessage(email) : '') ||
    GOOGLE_SIGNIN_FALLBACK
  return { message, code, email }
}

export const SessionProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const [raw, setRaw] = useState<Session | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const setSession = setRaw
  const session = raw && !raw.pendingConfirmation ? raw : null
  const pending = raw?.pendingConfirmation ? raw : null

  const refresh = useCallback(async (): Promise<Session | null> => {
    try {
      const res = await fetch('/api/session/me')
      const data = res.status === 200 ? await res.json() : null
      const fresh = (data?.session ?? null) as Session | null
      setRaw(fresh)
      return fresh && !fresh.pendingConfirmation ? fresh : null
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    // No cancellation flag. It only ever guarded two `setState` calls, which
    // React ignores on an unmounted component anyway — and a cleanup that ran
    // between the request and its answer left `loading` true forever, with the
    // page stuck on a spinner and nothing in the console to say why.
    const settle = async () => {
      try {
        const res = await fetch('/api/session/me')
        const data = res.status === 200 ? await res.json() : null
        setSession(data?.session ?? null)
      } catch {
        // Signed out is the safe reading of a failed probe.
        setSession(null)
      } finally {
        setLoading(false)
      }
    }

    settle()
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/session/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      // A closed account (a Suits applicant before the team opens it) is told why.
      if (res.status === 403) {
        try {
          const body = await res.json()
          const raw = typeof body === 'string' ? body : body?.message
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : null
          throw new Error(parsed?.fr || parsed?.message || raw)
        } catch (cause) {
          if (cause instanceof Error && cause.message) throw cause
          throw new Error('Ce compte n’est pas encore ouvert.')
        }
      }
      throw new Error(
        res.status === 401 || res.status === 400
          ? 'Email ou mot de passe incorrect'
          : `Une erreur s'est produite`,
      )
    }

    const { session: fresh } = await res.json()
    setSession(fresh)
    return fresh as Session
  }, [])

  const signInWithGoogle = useCallback(
    async (
      credential: string,
      intendedPlan?: string,
      options?: { createIfMissing?: boolean; rejectExisting?: boolean },
    ) => {
      const res = await fetch('/api/session/google', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          credential,
          intendedPlan,
          createIfMissing: options?.createIfMissing,
          rejectExisting: options?.rejectExisting,
        }),
      })

      if (!res.ok) {
        let failure = {
          message: GOOGLE_SIGNIN_FALLBACK,
          code: '',
          email: '',
        }
        try {
          failure = readGoogleFailure(await res.json())
        } catch {
          // The fallback line stands.
        }
        if (failure.code === 'GOOGLE_NO_ACCOUNT') {
          throw new GoogleNoAccountError(failure.message, failure.email)
        }
        if (failure.code === 'GOOGLE_ACCOUNT_EXISTS') {
          throw new GoogleAccountExistsError(
            failure.message || accountExistsMessage(failure.email),
            failure.email,
          )
        }
        throw new Error(failure.message)
      }

      const { session: fresh } = await res.json()
      setSession(fresh)
      return fresh as Session
    },
    [],
  )

  const signOut = useCallback(async () => {
    await fetch('/api/session/logout', { method: 'POST' })
    setSession(null)
  }, [])

  const abandonUnpaid = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/session/abandon', { method: 'POST' })
      const body = res.ok ? await res.json() : null
      if (body?.removed) {
        setSession(null)
        return true
      }
    } catch {
      // The session stays as it was.
    }
    return false
  }, [])

  const value = useMemo(
    () => ({
      session,
      pending,
      refresh,
      loading,
      signIn,
      signInWithGoogle,
      signOut,
      abandonUnpaid,
    }),
    [
      session,
      pending,
      refresh,
      loading,
      signIn,
      signInWithGoogle,
      signOut,
      abandonUnpaid,
    ],
  )

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  )
}

export const useSession = (): SessionState => {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSession must be used inside a SessionProvider')
  }
  return context
}

/**
 * Where to send a visitor who needs to sign in first, and how to get them back.
 *
 * The whole current URL is carried, not just the path, so a half-filled
 * booking survives the detour — the issue asks for the visitor to return to
 * the slot they had chosen rather than start again.
 */
export const signInHref = (returnTo: string): string =>
  `/login?next=${encodeURIComponent(returnTo)}`

/** The `next` parameter, refused unless it is a path on this site. */
export const useReturnTo = (fallback = '/'): string => {
  const { query } = useRouter()
  const next = Array.isArray(query.next) ? query.next[0] : query.next

  // An absolute URL here would turn the login page into an open redirect.
  if (!next || !next.startsWith('/') || next.startsWith('//')) return fallback
  return next
}
