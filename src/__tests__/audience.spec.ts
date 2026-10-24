import { describe, expect, it } from 'vitest'

import {
  audienceOfPath,
  otherEntry,
  spaceOf,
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
})

describe('signing in through the wrong door', () => {
  it('refuses a cabinet account on "Mon espace" and says where to go', () => {
    const message = wrongSpaceMessage('CLIENT', 'PRO')
    expect(message).toContain('compte cabinet')
    expect(message).toContain('Espace cabinet')
  })

  it('refuses a client account on "Espace cabinet" and says where to go', () => {
    const message = wrongSpaceMessage('PRO', 'CLIENT')
    expect(message).toContain('compte client')
    expect(message).toContain('Mon espace')
  })

  it('lets the right account through, and an administrator anywhere', () => {
    expect(wrongSpaceMessage('CLIENT', 'CLIENT')).toBeNull()
    expect(wrongSpaceMessage('PRO', 'PRO')).toBeNull()
    expect(wrongSpaceMessage('PRO', 'ADMIN')).toBeNull()
    expect(wrongSpaceMessage('CLIENT', 'ADMIN')).toBeNull()
  })

  it('asks nothing when the sign-in is not for a space', () => {
    expect(wrongSpaceMessage(null, 'PRO')).toBeNull()
  })

  it('points at the other entry', () => {
    expect(otherEntry('CLIENT').href).toBe('/espace-cabinet')
    expect(otherEntry('PRO').href).toBe('/mon-espace')
  })
})
