import { describe, expect, it } from 'vitest'

import { CoordinateType } from '@/api/enums/coordinate.type.enum'
import { ProAccount } from '@/api/models/proAccount'
import {
  activePlanName,
  isVerificationPending,
  normalizeSex,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'

/**
 * Flattening a professional's account into an editable form, and back.
 *
 * This is the seam that carries the risk in the espace-pro profile page. The
 * account arrives nested — coordinates by type, a list of addresses, skills as
 * objects — and the form is flat. Getting the flatten/unflatten wrong loses a
 * pro's phone, silently deactivates their account, or turns "I work remotely"
 * into a blank address. It is pure, so it is tested on its own.
 */

const account = (over: Partial<ProAccount> = {}): ProAccount => ({
  id: 'acc-1',
  firstName: 'Nahla',
  lastName: 'Hartani',
  sex: 'femme',
  profession: 'Juriste',
  description: 'Corem ipsum.',
  isActivated: true,
  coordinates: [
    {
      id: 'c1',
      type: CoordinateType.EMAIL,
      content: 'nahla@exemple.dz',
      priority: true,
    },
    {
      id: 'c2',
      type: CoordinateType.PHONE,
      content: '+213 555 00 00 00',
      priority: true,
    },
  ],
  addresses: [
    {
      id: 'a1',
      street: '1 rue du bon coeur',
      city: 'Alger',
      country: 'Algérie' as never,
      postCode: '16000',
      priority: true,
    },
  ],
  skills: [
    { id: 's1', displayName: 'Droit du travail' },
    { id: 's2', displayName: 'Droit commercial' },
  ],
  visitCount: 170,
  phoneClickCount: 20,
  planSubscriptions: [
    { plan: { name: 'plan-marhaba', displayName: 'Plan Marhaba' } },
  ],
  ...over,
})

describe('flattening an account into the form', () => {
  it('carries the plain fields across', () => {
    const f = toProfileForm(account())
    expect(f.firstName).toBe('Nahla')
    expect(f.lastName).toBe('Hartani')
    expect(f.sex).toBe('femme')
    expect(f.profession).toBe('Juriste')
    expect(f.description).toBe('Corem ipsum.')
  })

  it('pulls the e-mail and phone out of the coordinates by type', () => {
    const f = toProfileForm(account())
    expect(f.email).toBe('nahla@exemple.dz')
    expect(f.phone).toBe('+213 555 00 00 00')
  })

  it('prefers a priority coordinate over a non-priority one of the same type', () => {
    const f = toProfileForm(
      account({
        coordinates: [
          {
            id: 'c1',
            type: CoordinateType.PHONE,
            content: 'old',
            priority: false,
          },
          {
            id: 'c2',
            type: CoordinateType.PHONE,
            content: 'main',
            priority: true,
          },
        ],
      }),
    )
    expect(f.phone).toBe('main')
  })

  it('gives empty strings, not undefined, when a coordinate is missing', () => {
    const f = toProfileForm(account({ coordinates: [] }))
    expect(f.email).toBe('')
    expect(f.phone).toBe('')
  })

  it('takes the priority address, and its parts', () => {
    const f = toProfileForm(account())
    expect(f.address).toEqual({
      street: '1 rue du bon coeur',
      zipcode: '16000',
      city: 'Alger',
      country: 'Algérie',
    })
    expect(f.remote).toBe(false)
  })

  it('reads "works remotely" only when the record is truly city-only', () => {
    // The design's checkbox means "je remplis uniquement la ville": a city with
    // no street, no zipcode, no country.
    const f = toProfileForm(
      account({
        addresses: [
          { id: 'a1', street: '', city: 'Oran', country: '' as never },
        ],
      }),
    )
    expect(f.remote).toBe(true)
    expect(f.address.city).toBe('Oran')
  })

  it('flattens skills to their display names', () => {
    expect(toProfileForm(account()).skills).toEqual([
      'Droit du travail',
      'Droit commercial',
    ])
  })

  it('canonicalises the stored sex, which has been written both ways', () => {
    // Some rows hold 'MALE'/'FEMALE', others 'homme'/'femme'. The select only
    // knows the French pair, so a raw 'MALE' must not read as "no gender".
    expect(normalizeSex('MALE')).toBe('homme')
    expect(normalizeSex('FEMALE')).toBe('femme')
    expect(normalizeSex('homme')).toBe('homme')
    expect(normalizeSex(' Femme ')).toBe('femme')
    expect(normalizeSex(null)).toBe('')
    expect(normalizeSex('autre')).toBe('')
    expect(toProfileForm(account({ sex: 'MALE' })).sex).toBe('homme')
  })

  it('exposes the counters and the active plan for the profile card', () => {
    const f = toProfileForm(account())
    expect(f.visitCount).toBe(170)
    expect(f.phoneClickCount).toBe(20)
    expect(activePlanName(account())).toBe('plan-marhaba')
  })
})

describe('unflattening the form into an update payload', () => {
  it('uses the latest usable subscription instead of a pending or expired one', () => {
    const now = new Date('2026-10-14T00:00:00Z').getTime()
    const current = account({
      planSubscriptions: [
        {
          status: 'pending',
          startAt: '2026-10-13',
          plan: { name: 'plan-oustad' },
        },
        {
          status: 'succeed',
          startAt: '2026-01-01',
          expireAt: '2026-04-01',
          plan: { name: 'plan-suits' },
        },
        {
          status: 'succeed',
          startAt: '2026-09-01',
          expireAt: '2026-11-30',
          plan: { name: 'plan-marhaba' },
        },
      ],
    })

    expect(activePlanName(current, now)).toBe('plan-marhaba')
  })

  it('round-trips the core fields', () => {
    const f = toProfileForm(account())
    const p = toUpdatePayload(f, account())
    expect(p.firstName).toBe('Nahla')
    expect(p.lastName).toBe('Hartani')
    expect(p.sex).toBe('femme')
    expect(p.profession).toBe('Juriste')
    expect(p.email).toBe('nahla@exemple.dz')
    expect(p.phoneNumber).toBe('+213 555 00 00 00')
    expect(p.skills).toEqual(['Droit du travail', 'Droit commercial'])
  })

  it('preserves isActivated from the loaded account, never silently flipping it', () => {
    // isActivated is required by the update DTO; a form that does not carry it
    // must not send `false` and deactivate the account.
    const p = toUpdatePayload(
      toProfileForm(account()),
      account({ isActivated: true }),
    )
    expect(p.isActivated).toBe(true)
  })

  it('sends only the city when the pro works remotely', () => {
    const f = toProfileForm(account())
    const p = toUpdatePayload({ ...f, remote: true }, account())
    expect(p.address?.city).toBe('Alger')
    expect(p.address?.street).toBe('')
    expect(p.address?.zipcode).toBe('')
  })

  it('trims whitespace the pro typed', () => {
    const f = toProfileForm(account())
    const p = toUpdatePayload(
      { ...f, firstName: '  Nahla  ', email: ' nahla@exemple.dz ' },
      account(),
    )
    expect(p.firstName).toBe('Nahla')
    expect(p.email).toBe('nahla@exemple.dz')
  })

  it('drops blank skills rather than sending empty strings', () => {
    const f = toProfileForm(account())
    const p = toUpdatePayload(
      { ...f, skills: ['Droit fiscal', '', '   '] },
      account(),
    )
    expect(p.skills).toEqual(['Droit fiscal'])
  })

  it('omits the address entirely when the section saved is not Information', () => {
    // Editing "À propos" must not carry the address, or the back end would
    // delete-and-reinsert the pro's addresses as a side effect.
    const p = toUpdatePayload(toProfileForm(account()), account(), {
      includeAddress: false,
    })
    expect(p.address).toBeUndefined()
    // Skills still travel — omitting them would delete them.
    expect(p.skills).toEqual(['Droit du travail', 'Droit commercial'])
  })

  it('falls back to the raw stored sex rather than sending an empty one', () => {
    // A legacy 'MALE' normalises to '' for the select but must not be sent as
    // '' — the DTO requires sex, so that would 400 every save.
    const acc = account({ sex: 'MALE' })
    const f = toProfileForm(acc) // f.sex === 'homme'
    expect(toUpdatePayload({ ...f, sex: '' }, acc).sex).toBe('MALE')
  })

  it('does not read a partial address as remote, nor strip its parts', () => {
    // City + zipcode + country but no street: a real partial address, not a
    // remote worker. It must round-trip without losing zipcode/country.
    const acc = account({
      addresses: [
        {
          id: 'a1',
          street: '',
          city: 'Alger',
          country: 'Algérie' as never,
          postCode: '16000',
          priority: true,
        },
      ],
    })
    const f = toProfileForm(acc)
    expect(f.remote).toBe(false)
    const p = toUpdatePayload(f, acc)
    expect(p.address?.zipcode).toBe('16000')
    expect(p.address?.country).toBe('Algérie')
  })

  it('keeps the identity documents already on the account when none are re-uploaded', () => {
    const p = toUpdatePayload(
      toProfileForm(account()),
      account({ cardId: 'card-123', cardPro: 'pro-456' }),
    )
    expect(p.cardId).toBe('card-123')
    expect(p.cardPro).toBe('pro-456')
  })
})

describe('Suits verification-pending state (#139)', () => {
  it('is pending for an unverified Suits account', () => {
    const a = account({
      isConfirmed: false,
      planSubscriptions: [
        { plan: { name: 'plan-suits', displayName: 'Access Suits' } },
      ],
    })
    expect(isVerificationPending(a)).toBe(true)
  })
  it('is not pending once the Suits account is verified', () => {
    const a = account({
      isConfirmed: true,
      planSubscriptions: [
        { plan: { name: 'plan-suits', displayName: 'Access Suits' } },
      ],
    })
    expect(isVerificationPending(a)).toBe(false)
  })
  it('is never pending for Access / Plus', () => {
    expect(isVerificationPending(account({ isConfirmed: false }))).toBe(false)
  })

  describe('présence digitale and the competences put forward', () => {
    const withSkills = () =>
      account({
        website: 'https://cabinet.example',
        socialLinks: { linkedin: 'https://linkedin.com/in/x' },
        skills: [
          { id: 's1', name: 'droit-penal', displayName: 'Droit pénal' },
          { id: 's2', name: 'droit-social', displayName: 'Droit social' },
          { id: 's3', name: 'droit-fiscal', displayName: 'Droit fiscal' },
        ] as never,
        featuredSkills: ['droit-social', 'droit-penal'],
      })

    it('reads the website, one link per network and the put-forward competences', () => {
      const form = toProfileForm(withSkills())
      expect(form.website).toBe('https://cabinet.example')
      expect(form.socialLinks.linkedin).toBe('https://linkedin.com/in/x')
      expect(form.socialLinks.tiktok).toBe('')
      // Stored by slug, edited by display name, in the cabinet's own order.
      expect(form.featuredSkills).toEqual(['Droit social', 'Droit pénal'])
    })

    it('starts with empty links for an account that never filled them in', () => {
      const form = toProfileForm(account())
      expect(form.website).toBe('')
      expect(Object.values(form.socialLinks).every((v) => v === '')).toBe(true)
      expect(form.featuredSkills).toEqual([])
    })

    it('always sends the put-forward competences with the skills, as a subset of them', () => {
      const acc = withSkills()
      const form = toProfileForm(acc)
      form.skills = ['Droit pénal']
      const payload = toUpdatePayload(form, acc)
      expect(payload.skills).toEqual(['Droit pénal'])
      expect(payload.featuredSkills).toEqual(['Droit pénal'])
    })

    it('sends the website and links only when the digital card is saved', () => {
      const acc = withSkills()
      const form = toProfileForm(acc)
      expect(toUpdatePayload(form, acc).website).toBeUndefined()
      expect(toUpdatePayload(form, acc).socialLinks).toBeUndefined()

      form.website = ' www.cabinet.example '
      form.socialLinks.tiktok = ''
      const payload = toUpdatePayload(form, acc, { includeDigital: true })
      expect(payload.website).toBe('www.cabinet.example')
      expect(payload.socialLinks).toMatchObject({
        linkedin: 'https://linkedin.com/in/x',
        tiktok: '',
      })
    })
  })
})

describe('the languages a cabinet works in', () => {
  it('are read from the account, empty when none was given', () => {
    expect(toProfileForm(account()).languages).toEqual([])
    expect(
      toProfileForm(account({ languages: ['Arabe', 'Français'] })).languages,
    ).toEqual(['Arabe', 'Français'])
  })

  it('are sent only when the Langues card is saved: every other save leaves them alone', () => {
    const acc = account({ languages: ['Arabe'] })
    const form = { ...toProfileForm(acc), languages: ['Arabe', 'Anglais'] }
    expect(toUpdatePayload(form, acc).languages).toBeUndefined()
    expect(
      toUpdatePayload(form, acc, { includeAddress: true }).languages,
    ).toBeUndefined()
    expect(
      toUpdatePayload(form, acc, { includeLanguages: true }).languages,
    ).toEqual(['Arabe', 'Anglais'])
  })

  it('can be cleared by saving an empty list', () => {
    const acc = account({ languages: ['Arabe'] })
    const form = { ...toProfileForm(acc), languages: [] as string[] }
    expect(
      toUpdatePayload(form, acc, { includeLanguages: true }).languages,
    ).toEqual([])
  })
})
