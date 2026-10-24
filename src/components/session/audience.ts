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
    default:
      return '/mon-espace'
  }
}

export const SPACE_NAME: Record<Audience, string> = {
  CLIENT: 'Mon espace',
  PRO: 'Espace cabinet',
}

/**
 * What to tell someone who signed in through the wrong door, or null when the
 * account fits (or is an administrator, who has their own back office).
 */
export const wrongSpaceMessage = (
  audience: Audience | null,
  accountType?: string | null,
): string | null => {
  const type = (accountType ?? '').toUpperCase()
  if (!audience || type === 'ADMIN' || type === audience) return null
  if (audience === 'CLIENT') {
    return 'Ce compte est un compte cabinet. « Mon espace » est réservé aux clients : utilisez « Espace cabinet » pour vous connecter.'
  }
  return 'Ce compte est un compte client. « Espace cabinet » est réservé aux professionnels : utilisez « Mon espace » pour vous connecter.'
}

/** The entry point of the other space, for the link that goes with the message. */
export const otherEntry = (
  audience: Audience,
): { href: string; label: string } =>
  audience === 'CLIENT'
    ? { href: '/espace-cabinet', label: 'Aller à l’espace cabinet' }
    : { href: '/mon-espace', label: 'Aller à mon espace' }
