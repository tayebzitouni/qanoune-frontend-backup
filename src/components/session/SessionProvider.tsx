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
  session: Session | null
  /** True until the first `/api/session/me` answers, so the header can wait. */
  loading: boolean
  signIn: (email: string, password: string) => Promise<Session>
  signOut: () => Promise<void>
}

const SessionContext = createContext<SessionState | null>(null)

export const SessionProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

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

  const signOut = useCallback(async () => {
    await fetch('/api/session/logout', { method: 'POST' })
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({ session, loading, signIn, signOut }),
    [session, loading, signIn, signOut],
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
