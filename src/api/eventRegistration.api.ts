import client from '@/axios'

import { BookingError, proxied } from './booking.api'

/*
 * Registering for an Event, from the browser.
 *
 * Every call goes through the authenticated proxy (`/api/booking`), which attaches
 * the session the page cannot read. None of them sends an amount: the price is
 * resolved by the server from the Event. The one thing the payer decides is the
 * currency (dinars by SATIM, euros by Mollie); the rail follows from it.
 */

export type RegistrationStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'attended'

export type PaymentState = 'free' | 'pending' | 'paid' | 'failed'

export type RegistrationView = {
  id: string
  trackingCode: string
  status: RegistrationStatus
  event: { id: string; title: string; startAt: string; endAt: string | null }
  /** Major units, null for a free event. */
  amount: number | null
  currency: string | null
  paymentState: PaymentState
  createdAt: string
  confirmedAt: string | null
  /** The event's Meet link, one for everyone registered: only once confirmed. */
  meetLink: string | null
}

export type RegistrationRefusalCode =
  | 'unavailable'
  | 'over'
  | 'closed'
  | 'full'
  | 'already_registered'
  | 'payment_pending'

export type RegistrationQuote =
  | { kind: 'free' }
  | {
      kind: 'paid'
      amount: number
      currency: 'DZD' | 'EUR'
      /** "3 500 DZD", "50 €": ready to show. */
      label: string
    }
  | { kind: 'unavailable'; reason: string }

export type PaymentCurrency = 'DZD' | 'EUR'

/** One way to pay: a currency the event has a price in, and the rail that takes it. */
export type PaymentOption = {
  currency: PaymentCurrency
  gateway: 'satim' | 'mollie'
  /** Whole units; 0 when the event has no price in this currency. */
  amount: number
  available: boolean
  /** "7 000 DZD", "50 €": ready to show; null when not available. */
  label: string | null
}

/** What the registration form needs to know about this person and this event. */
export type RegistrationForm = {
  event: RegistrationView['event']
  attendee: { name: string; email: string | null; phone: string | null }
  /** `ok` is false with a code and a reason when this person cannot register. */
  decision: {
    ok: boolean
    code?: RegistrationRefusalCode
    message?: string
  }
  quote: RegistrationQuote
  /** Both ways to pay a paid event (none for a free one): the payer picks. */
  options: PaymentOption[]
  /** The currency this person's country points to, to start from. */
  suggested: PaymentCurrency
  registration: RegistrationView | null
}

/** Where a registration stands, for the page the payer comes back to. */
export type RegistrationStatusView = {
  trackingCode: string
  status: RegistrationStatus
  paymentState: PaymentState
  event: RegistrationView['event']
  amount: number | null
  currency: string | null
  /** Only for a confirmed registration (see RegistrationView). */
  meetLink?: string | null
}

/** Whether a registration holds a place the person should be told about. */
export const isActiveRegistration = (
  registration: Pick<RegistrationView, 'status'> | null | undefined,
): boolean =>
  !!registration &&
  ['pending', 'confirmed', 'attended'].includes(registration.status)

/** What the form of a visitor with no account needs: no person, only the event. */
export type GuestRegistrationForm = {
  event: RegistrationView['event']
  decision: RegistrationForm['decision']
  options: PaymentOption[]
}

/** The small form a visitor fills in instead of opening an account. */
export type GuestDetails = {
  firstName: string
  lastName: string
  email: string
  /** With its country code: "+213555123456". */
  phone: string
  country: string
  city: string
  consent: true
}

/** A refusal of the guest form, with the code the interface can act on. */
export class GuestRegistrationError extends BookingError {
  readonly code: string

  constructor(message: string, status: number, code = '') {
    super(message, status)
    this.name = 'GuestRegistrationError'
    this.code = code
  }
}

const asGuestError = (error: unknown, fallback: string) => {
  const response = (error as { response?: { status?: number; data?: unknown } })
    .response
  const data = response?.data as { fr?: string; message?: string } | undefined
  let message = data?.fr
  let code = ''
  if (data?.message) {
    try {
      const parsed = JSON.parse(data.message)
      message = message ?? parsed.fr ?? parsed.en
      code = parsed.code ?? ''
    } catch {
      message = message ?? (data.message.length < 200 ? data.message : '')
    }
  }
  return new GuestRegistrationError(
    message || fallback,
    response?.status ?? 0,
    code,
  )
}

const EventRegistrationAPI = {
  /** The signed-in person's own registrations. */
  mine: async (): Promise<RegistrationView[]> =>
    (
      (await proxied('event-registrations/mine')) as {
        list: RegistrationView[]
      }
    ).list,

  /** May this person register, what would it cost, and are they already? */
  form: async (eventId: string): Promise<RegistrationForm> =>
    (await proxied(`event-registrations/event/${eventId}`)) as RegistrationForm,

  /**
   * Registers. For a paid event the answer carries where to pay; the caller
   * navigates there. The body holds the currency the payer chose and nothing
   * else: no amount, no rail.
   */
  register: async (
    eventId: string,
    currency?: PaymentCurrency,
  ): Promise<{ registration: RegistrationView; redirectUrl: string | null }> =>
    (await proxied(`event-registrations/event/${eventId}`, {
      method: 'POST',
      body: JSON.stringify(currency ? { currency } : {}),
    })) as { registration: RegistrationView; redirectUrl: string | null },

  /** The form of a visitor with no account: may they register, and the ways to pay. */
  guestForm: async (eventId: string): Promise<GuestRegistrationForm> => {
    try {
      const { data } = await client.get(
        `/event-registrations/event/${encodeURIComponent(eventId)}/guest`,
      )
      return data
    } catch (error) {
      throw asGuestError(error, 'Impossible de charger l’inscription.')
    }
  },

  /**
   * Registers a visitor with no account. The body holds who they are and the
   * currency they chose — no amount, no rail. For a paid event the answer says
   * where to pay.
   */
  registerAsGuest: async (
    eventId: string,
    details: GuestDetails,
    currency?: PaymentCurrency,
  ): Promise<{
    registration: RegistrationView
    redirectUrl: string | null
    /** The address already had a space: the registration was added to it. */
    existingAccount?: boolean
  }> => {
    try {
      const { data } = await client.post(
        `/event-registrations/event/${encodeURIComponent(eventId)}/guest`,
        currency ? { ...details, currency } : details,
      )
      return data
    } catch (error) {
      throw asGuestError(error, 'L’inscription n’a pas pu être enregistrée.')
    }
  },

  /** The receipt of a paid registration, by its code (no account to sign in to). */
  receiptUrl: (trackingCode: string): string =>
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/event-registrations/${encodeURIComponent(
      trackingCode,
    )}/receipt`,

  /**
   * Where a registration stands, keyed by the code the person was given. Public:
   * the page a payer returns to has no session of its own to rely on, and the
   * server settles at most what the gateway has already confirmed.
   */
  status: async (trackingCode: string): Promise<RegistrationStatusView> => {
    try {
      const { data } = await client.get(
        `/event-registrations/${encodeURIComponent(trackingCode)}`,
      )
      return data
    } catch (error) {
      const status =
        (error as { response?: { status?: number } }).response?.status ?? 0
      throw new BookingError(
        status === 404
          ? 'Inscription introuvable'
          : 'Impossible de lire cette inscription',
        status,
      )
    }
  },
}

export default EventRegistrationAPI
