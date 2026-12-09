import { describe, expect, it } from 'vitest'

import {
  audienceOfPath,
  homeAfterAuth,
  noAccountMessage,
  otherEntry,
  spaceOf,
  unpaidResumeHref,
  wrongSpaceMessage,
} from '@/components/session/audience'

describe('which space a path belongs to', () => {
  it('reads the client space and the cabinet space', () => {
    expect(audienceOfPath('/mon-espace')).toBe('CLIENT')
    expect(audienceOfPath('/mon-espace?section=payments')).toBe('CLIENT')
    expect(audienceOfPath('/mes-rendez-vous')).toBe('CLIENT')
    expect(audienceOfPath('/espace-pro')).toBe('PRO')
    expect(audienceOfPath('/espace-pro?section=agenda')).toBe('PRO')
  })

  it('knows nothing about the rest of the site', () => {
    expect(audienceOfPath('/')).toBeNull()
    expect(audienceOfPath('/reservation')).toBeNull()
    expect(audienceOfPath('/mon-espace-secret')).toBeNull()
    expect(audienceOfPath(undefined)).toBeNull()
    expect(audienceOfPath('')).toBeNull()
  })
})

describe('where an account belongs', () => {
  it('sends each type to its own space', () => {
    expect(spaceOf('CLIENT')).toBe('/mon-espace')
    expect(spaceOf('PRO')).toBe('/espace-pro')
    expect(spaceOf('ADMIN')).toBe('/admin')
    expect(spaceOf('pro')).toBe('/espace-pro')
  })

  it('treats an unknown type as a client rather than guessing a back office', () => {
    expect(spaceOf('')).toBe('/mon-espace')
    expect(spaceOf(undefined)).toBe('/mon-espace')
  })

  it('sends an unpaid client abonnement to the offer, not Mon espace', () => {
    expect(
      unpaidResumeHref({
        accountType: 'CLIENT',
        registrationPending: true,
      }),
    ).toBe('/offre-de-service?plan=abonnement-particulier')
    expect(
      homeAfterAuth({
        accountType: 'CLIENT',
        registrationPending: true,
      }),
    ).toBe('/offre-de-service?plan=abonnement-particulier')
  })

  it('sends an unpaid cabinet offer to paiement, not Espace cabinet', () => {
    expect(
      unpaidResumeHref({
        accountType: 'PRO',
        registrationPending: true,
      }),
    ).toBe('/paiement?plan=access-plus')
    expect(
      homeAfterAuth({ accountType: 'PRO', registrationPending: false }),
    ).toBe('/espace-pro')
  })
})

describe('signing in through the wrong door', () => {
  it('says there is no client account for a cabinet e-mail on "Mon espace"', () => {
    expect(noAccountMessage('CLIENT', 'PRO')).toBe(
      'Il n’y a pas de compte client associé à cet e-mail.',
    )
  })

  it('says there is no cabinet account for a client e-mail on "Espace cabinet"', () => {
    expect(noAccountMessage('PRO', 'CLIENT')).toBe(
      'Il n’y a pas de compte cabinet associé à cet e-mail.',
    )
  })

  it('says nothing when the account fits, or for an administrator', () => {
    expect(noAccountMessage('CLIENT', 'CLIENT')).toBeNull()
    expect(noAccountMessage('PRO', 'PRO')).toBeNull()
    expect(noAccountMessage('PRO', 'ADMIN')).toBeNull()
    expect(noAccountMessage('CLIENT', 'ADMIN')).toBeNull()
    expect(noAccountMessage(null, 'PRO')).toBeNull()
  })

  it('tells someone already signed in what they are signed in as', () => {
    expect(wrongSpaceMessage('CLIENT', 'PRO')).toContain('compte cabinet')
    expect(wrongSpaceMessage('PRO', 'CLIENT')).toContain('compte client')
    expect(wrongSpaceMessage('PRO', 'PRO')).toBeNull()
    expect(wrongSpaceMessage('PRO', 'ADMIN')).toBeNull()
    expect(wrongSpaceMessage(null, 'PRO')).toBeNull()
  })

  it('points at the other entry', () => {
    expect(otherEntry('CLIENT').href).toBe('/espace-cabinet')
    expect(otherEntry('PRO').href).toBe('/mon-espace')
  })
})
