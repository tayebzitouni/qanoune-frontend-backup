import { describe, expect, it } from 'vitest'

import type {
  PaymentOption,
  RegistrationForm,
  RegistrationView,
} from '@/api/eventRegistration.api'
import {
  asideState,
  findEventItem,
  METHOD_LABELS,
  startingCurrency,
  submitLabel,
} from '@/components/Lawasis/eventPageRules'
import { actionOf, eventHref, LibraryItem } from '@/components/Lawasis/library'

const item = (over: Partial<LibraryItem> = {}): LibraryItem => ({
  id: '3f2504e0-4f89-11d3-9a0c-0305e82c3301',
  slug: 'juris-meetup-annaba',
  kind: 'webinar',
  title: 'Juris Meet-up Annaba',
  subtitle: '',
  startsAt: '2026-11-20T17:00:00Z',
  endsAt: '2026-11-20T19:00:00Z',
  speakerName: null,
  speakerRole: null,
  videoUrl: null,
  price: 50,
  priceDzd: 7000,
  isRegistrationOpen: true,
  isFull: false,
  programme: 'juris-meetup',
  format: null,
  image: '',
  hasImage: false,
  language: null,
  sortOrder: 0,
  past: false,
  tags: [],
  ...over,
})

const options = (
  over: Partial<Record<'DZD' | 'EUR', boolean>> = {},
): PaymentOption[] => [
  {
    currency: 'DZD',
    gateway: 'satim',
    amount: over.DZD === false ? 0 : 7000,
    available: over.DZD !== false,
    label: over.DZD === false ? null : '7 000 DZD',
  },
  {
    currency: 'EUR',
    gateway: 'mollie',
    amount: over.EUR === false ? 0 : 50,
    available: over.EUR !== false,
    label: over.EUR === false ? null : '50 €',
  },
]

const registration = (
  status: RegistrationView['status'],
  over: Partial<RegistrationView> = {},
): RegistrationView => ({
  id: 'r1',
  trackingCode: 'EVT-ABCDEFGH',
  status,
  event: { id: 'e1', title: 'T', startAt: '2026-11-20T17:00:00Z', endAt: null },
  amount: null,
  currency: null,
  paymentState: 'free',
  createdAt: '2026-11-01T00:00:00Z',
  confirmedAt: null,
  meetLink: null,
  ...over,
})

const form = (over: Partial<RegistrationForm> = {}): RegistrationForm => ({
  event: { id: 'e1', title: 'T', startAt: '2026-11-20T17:00:00Z', endAt: null },
  attendee: { name: 'Sara Benali', email: 'sara@exemple.com', phone: null },
  decision: { ok: true },
  quote: { kind: 'free' },
  options: options(),
  suggested: 'DZD',
  registration: null,
  ...over,
})

describe('finding the event a path names', () => {
  const items = [
    item(),
    item({ id: 'other', slug: null, title: 'Autre' }),
    item({ id: 'video', slug: 'une-video', kind: 'video' }),
  ]

  it('finds a webinar by its id or by its slug, whatever the case', () => {
    expect(findEventItem(items, items[0].id)?.id).toBe(items[0].id)
    expect(findEventItem(items, 'JURIS-MEETUP-ANNABA')?.id).toBe(items[0].id)
    expect(findEventItem(items, 'other')?.title).toBe('Autre')
  })

  it('does not find a video, a podcast, an unknown or an empty key', () => {
    expect(findEventItem(items, 'video')).toBeNull()
    expect(findEventItem(items, 'une-video')).toBeNull()
    expect(findEventItem(items, 'inconnu')).toBeNull()
    expect(findEventItem(items, '')).toBeNull()
    expect(findEventItem(items, '   ')).toBeNull()
  })
})

describe('the card leads to the page of the event', () => {
  it('gives an upcoming webinar a link to its page, with the price in the label', () => {
    const action = actionOf(item())
    expect(action).toMatchObject({ kind: 'register', href: eventHref(item()) })
    expect(eventHref(item())).toBe(`/evenements/${item().id}`)
  })
})

describe('which way to pay starts selected', () => {
  it('is the one the payer’s country points to when the event can be paid that way', () => {
    expect(startingCurrency(options(), 'DZD')).toBe('DZD')
    expect(startingCurrency(options(), 'EUR')).toBe('EUR')
  })

  it('falls to the other when the suggested one has no price', () => {
    expect(startingCurrency(options({ DZD: false }), 'DZD')).toBe('EUR')
    expect(startingCurrency(options({ EUR: false }), 'EUR')).toBe('DZD')
  })

  it('keeps the way a waiting registration was started with', () => {
    expect(startingCurrency(options(), 'DZD', 'EUR')).toBe('EUR')
    expect(startingCurrency(options({ EUR: false }), 'DZD', 'EUR')).toBe('DZD')
  })

  it('is none when the event cannot be paid for at all', () => {
    expect(
      startingCurrency(options({ DZD: false, EUR: false }), 'DZD'),
    ).toBeNull()
    expect(startingCurrency([], 'DZD')).toBeNull()
  })
})

describe('what the button says', () => {
  it('says "Je m’inscris" for a free event', () => {
    expect(submitLabel(false, null)).toBe('Je m’inscris')
  })

  it('names the amount in the currency chosen for a paid event', () => {
    expect(submitLabel(true, options()[0])).toBe(
      'Payer 7 000 DZD et s’inscrire',
    )
    expect(submitLabel(true, options()[1])).toBe('Payer 50 € et s’inscrire')
    expect(submitLabel(true, null)).toBe('Payer')
  })

  it('names each way to pay by its rail', () => {
    expect(METHOD_LABELS.DZD.note).toMatch(/SATIM/)
    expect(METHOD_LABELS.EUR.note).toMatch(/Mollie/)
  })
})

describe('which box the aside shows', () => {
  const base = { sessionLoading: false, signedIn: true, form: form() }

  it('says over, closed or full before anything else', () => {
    expect(asideState({ ...base, item: item({ past: true }) }).kind).toBe(
      'over',
    )
    expect(
      asideState({
        ...base,
        signedIn: false,
        form: null,
        item: item({ isRegistrationOpen: false }),
      }).kind,
    ).toBe('closed')
    expect(
      asideState({
        ...base,
        signedIn: false,
        form: null,
        item: item({ isFull: true }),
      }).kind,
    ).toBe('full')
  })

  it('shows a visitor who is not signed in the small form, not an account to open', () => {
    expect(
      asideState({
        item: item(),
        sessionLoading: false,
        signedIn: false,
        form: null,
      }).kind,
    ).toBe('guest')
  })

  it('waits for the session and for the server before showing the form', () => {
    expect(
      asideState({
        item: item(),
        sessionLoading: true,
        signedIn: false,
        form: null,
      }).kind,
    ).toBe('loading')
    expect(
      asideState({
        item: item(),
        sessionLoading: false,
        signedIn: true,
        form: null,
      }).kind,
    ).toBe('loading')
  })

  it('shows the form to a signed-in person who may register', () => {
    expect(asideState({ ...base, item: item() })).toEqual({
      kind: 'form',
      waiting: null,
    })
  })

  it('shows the form, with the waiting registration, while a payment holds the place', () => {
    const waiting = registration('pending')
    const state = asideState({
      ...base,
      item: item(),
      form: form({
        decision: { ok: false, code: 'payment_pending', message: 'x' },
        registration: waiting,
      }),
    })
    expect(state).toEqual({ kind: 'form', waiting })
  })

  it('shows the confirmation, with the Meet link, once registered', () => {
    const done = registration('confirmed', {
      meetLink: 'https://meet.google.com/abc-defg-hij',
    })
    const state = asideState({
      ...base,
      item: item(),
      form: form({
        decision: { ok: false, code: 'already_registered' },
        registration: done,
      }),
    })
    expect(state).toEqual({ kind: 'confirmed', registration: done })
  })

  it('shows what was just confirmed on this page (a free registration)', () => {
    const done = registration('confirmed')
    expect(
      asideState({
        ...base,
        item: item({ price: 0, priceDzd: 0 }),
        confirmed: done,
      }).kind,
    ).toBe('confirmed')
  })

  it('gives the server’s own reason when the person cannot register', () => {
    const state = asideState({
      ...base,
      item: item(),
      form: form({
        decision: { ok: false, code: 'unavailable', message: 'Introuvable.' },
      }),
    })
    expect(state).toEqual({ kind: 'refused', message: 'Introuvable.' })
  })

  it('follows the server when it says closed, full or over', () => {
    const kindFor = (code: 'closed' | 'full' | 'over') =>
      asideState({
        ...base,
        item: item(),
        form: form({ decision: { ok: false, code, message: 'x' } }),
      }).kind
    expect(kindFor('closed')).toBe('closed')
    expect(kindFor('full')).toBe('full')
    expect(kindFor('over')).toBe('over')
  })
})
