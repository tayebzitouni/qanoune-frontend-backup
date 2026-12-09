/**
 * Which space a sign-in is for, and where an account belongs.
 *
 * "Mon espace" is for clients only; "Espace cabinet" is for professionals only.
 * The login page learns which one the visitor came through from the page they
 * were headed to (`?next=/mon-espace` or `?next=/espace-pro`), checks the
 * account type the back end reports after the password is accepted, and refuses
 * to land a person in the wrong space — it says where they belong instead.
 */

export type Audience = 'CLIENT' | 'PRO'

/** The space a path belongs to, or null for anywhere else on the site. */
export const audienceOfPath = (path?: string | null): Audience | null => {
  if (!path) return null
  const clean = path.split(/[?#]/)[0]
  if (clean === '/mon-espace' || clean.startsWith('/mon-espace/')) {
    return 'CLIENT'
  }
  if (clean === '/mes-rendez-vous') return 'CLIENT'
  if (clean === '/espace-pro' || clean.startsWith('/espace-pro/')) return 'PRO'
  return null
}

/** Where an account of this type lives. */
export const spaceOf = (accountType?: string | null): string => {
  switch ((accountType ?? '').toUpperCase()) {
    case 'PRO':
      return '/espace-pro'
    case 'ADMIN':
      return '/admin'
    case 'TEAM':
      return '/equipe'
    default:
      return '/mon-espace'
  }
}

/**
 * Where to send an account whose offer is not paid yet — never into Mon espace
 * or Espace cabinet. The funnel itself keeps the payment going.
 */
export const unpaidResumeHref = (account: {
  accountType?: string | null
  registrationPending?: boolean
}): string | null => {
  if (!account.registrationPending) return null
  const type = (account.accountType ?? '').toUpperCase()
  if (type === 'PRO') return '/paiement?plan=access-plus'
  if (type === 'CLIENT') {
    return '/offre-de-service?plan=abonnement-particulier'
  }
  return null
}

/** After login / e-mail confirmation: space if paid, payment resume if not. */
export const homeAfterAuth = (account: {
  accountType?: string | null
  registrationPending?: boolean
}): string => unpaidResumeHref(account) ?? spaceOf(account.accountType)

export const SPACE_NAME: Record<Audience, string> = {
  CLIENT: 'Mon espace',
  PRO: 'Espace cabinet',
}

/** Whether this account does not belong behind this door (administrators go anywhere). */
export const isWrongSpace = (
  audience: Audience | null,
  accountType?: string | null,
): boolean => {
  const type = (accountType ?? '').toUpperCase()
  return Boolean(audience) && type !== 'ADMIN' && type !== audience
}

/**
 * What a sign-in through the wrong door says: that this e-mail has no account
 * of that kind. Short on purpose — it does not explain the other space or lecture
 * the person, it only says there is nothing for them behind this door. Null when
 * the account fits.
 */
export const noAccountMessage = (
  audience: Audience | null,
  accountType?: string | null,
): string | null => {
  if (!isWrongSpace(audience, accountType)) return null
  return audience === 'CLIENT'
    ? 'Il n’y a pas de compte client associé à cet e-mail.'
    : 'Il n’y a pas de compte cabinet associé à cet e-mail.'
}

/**
 * For someone already signed in who opens the other space's page: what they are
 * signed in as and where that account belongs.
 */
export const wrongSpaceMessage = (
  audience: Audience | null,
  accountType?: string | null,
): string | null => {
  if (!isWrongSpace(audience, accountType)) return null
  if (audience === 'CLIENT') {
    return 'Vous êtes connecté avec un compte cabinet. « Mon espace » est réservé aux clients.'
  }
  return 'Vous êtes connecté avec un compte client. « Espace cabinet » est réservé aux professionnels.'
}

/** The entry point of the other space, for the link that goes with the message. */
export const otherEntry = (
  audience: Audience,
): { href: string; label: string } =>
  audience === 'CLIENT'
    ? { href: '/espace-cabinet', label: 'Aller à l’espace cabinet' }
    : { href: '/mon-espace', label: 'Aller à mon espace' }
