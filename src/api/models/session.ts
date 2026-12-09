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
  /**
   * The sign-up has not confirmed its e-mail address yet: it can type the code and
   * nothing else. The site treats it as nobody being signed in (see SessionProvider).
   */
  pendingConfirmation: boolean
  /**
   * The offer this account started buying is not paid yet. The site does not show
   * the account as open (no account chip in the header) until the payment lands.
   */
  registrationPending: boolean
}

/** Narrow the backend's login/me payload down to a Session. */
export const toSession = (payload: unknown): Session | null => {
  const user = payload as {
    id?: string
    email?: string
    pendingConfirmation?: boolean
    account?: {
      id?: string
      type?: string
      firstName?: string
      lastName?: string
      registrationPending?: boolean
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
    pendingConfirmation: user.pendingConfirmation === true,
    registrationPending: user.account.registrationPending === true,
  }
}
