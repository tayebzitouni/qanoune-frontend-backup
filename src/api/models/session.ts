import { UUID } from './common'

/**
 * What the site knows about the signed-in visitor.
 *
 * A deliberately small projection of the backend's user payload: the booking
 * flow needs the account id it books under, a name to greet with, and the
 * account type to decide whether to offer the professional's own diary.
 */
export type Session = {
  userId: UUID
  email: string
  accountId: UUID
  accountType: string
  firstName: string
  lastName: string
}

/** Narrow the backend's login/me payload down to a Session. */
export const toSession = (payload: unknown): Session | null => {
  const user = payload as {
    id?: string
    email?: string
    account?: {
      id?: string
      type?: string
      firstName?: string
      lastName?: string
    }
  } | null

  if (!user?.id || !user.account?.id) return null

  return {
    userId: user.id,
    email: user.email ?? '',
    accountId: user.account.id,
    accountType: user.account.type ?? '',
    firstName: user.account.firstName ?? '',
    lastName: user.account.lastName ?? '',
  }
}
