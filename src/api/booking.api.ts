import client from '@/axios'

import {
  Appointment,
  AppointmentAttachment,
  ConsultationType,
  GatewayChoice,
  HeldSlot,
  Slot,
} from './models/booking'
import { UUID } from './models/common'

/**
 * The booking API, in two halves.
 *
 * Browsing what is on offer needs no account, and goes straight to the back
 * end through the shared axios client, whose base URL already carries the
 * /public/api/v1 prefix.
 *
 * Booking needs one, and cannot go direct: the session token lives in an
 * httpOnly cookie the page cannot read, so those calls go through
 * /api/booking on this Next server, which attaches it. See src/server/session.
 */

/** A refusal the interface can act on, rather than a bare axios error. */
export class BookingError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'BookingError'
    this.status = status
  }
}

/**
 * Pull the readable half out of a back-end error.
 *
 * Errors arrive as a JSON string inside `message` — `{"fr": "...", "en": "..."}`
 * — and the French side is what the visitor should see.
 */
const messageFrom = (body: unknown, fallback: string): string => {
  const raw =
    typeof body === 'string' ? body : (body as { message?: string })?.message

  if (!raw) return fallback

  try {
    const parsed = JSON.parse(raw)
    return parsed.fr || parsed.en || fallback
  } catch {
    return typeof raw === 'string' && raw.length < 200 ? raw : fallback
  }
}

const asBookingError = (error: unknown, fallback: string): BookingError => {
  const response = (error as { response?: { status: number; data?: unknown } })
    .response
  return new BookingError(
    messageFrom(response?.data, fallback),
    response?.status ?? 0,
  )
}

/** Calls through the Next proxy, which holds the token. */
const proxied = async (
  path: string,
  init: RequestInit = {},
): Promise<unknown> => {
  const res = await fetch(`/api/booking/${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  })

  const body = await res.text()
  const parsed = body ? JSON.parse(body) : null

  if (!res.ok) {
    throw new BookingError(
      messageFrom(parsed, 'Une erreur est survenue'),
      res.status,
    )
  }
  return parsed
}

const BookingAPI = {
  /**
   * What a professional offers. Public.
   *
   * Omit `professionalId` for the platform's own offerings — the E-Consultation
   * with the Qanoune team, which belongs to no cabinet.
   */
  getConsultationTypes: async (
    professionalId?: UUID,
  ): Promise<ConsultationType[]> => {
    try {
      const { data } = await client.get('/appointments/consultation-types', {
        params: professionalId ? { professionalId } : {},
      })
      return data.list ?? []
    } catch (error) {
      throw asBookingError(error, 'Impossible de charger les prestations')
    }
  },

  /** Free slots over a window. Public. */
  getAvailability: async (params: {
    /** Omit for the platform diary. */
    professionalId?: UUID
    consultationTypeId: UUID
    from: Date
    to: Date
  }): Promise<Slot[]> => {
    try {
      const { data } = await client.get('/appointments/availability', {
        params: {
          ...(params.professionalId
            ? { professionalId: params.professionalId }
            : {}),
          consultationTypeId: params.consultationTypeId,
          from: params.from.toISOString(),
          to: params.to.toISOString(),
        },
      })
      return data.slots ?? []
    } catch (error) {
      throw asBookingError(error, 'Impossible de charger les disponibilités')
    }
  },

  /** Which gateway and currency apply, before anything is charged. Public. */
  getPaymentMethod: async (accountId: UUID): Promise<GatewayChoice | null> => {
    try {
      const { data } = await client.get('/appointments/payment-method', {
        params: { accountId },
      })
      return data
    } catch {
      // Only decides which wording to show; the back end decides for real.
      return null
    }
  },

  /**
   * Ask the gateway what happened, once the payer is back.
   *
   * Public on purpose: the client returns from SATIM with no token, and the
   * answer comes from a server-to-server check, never from the browser.
   */
  settlePayment: async (
    orderReference: string,
  ): Promise<{
    status: string
    appointmentId: UUID | null
    meetLink: string | null
  }> => {
    try {
      const { data } = await client.get('/appointments/payment-return', {
        params: { orderReference },
      })
      return data
    } catch (error) {
      throw asBookingError(error, 'Impossible de vérifier le paiement')
    }
  },

  /**
   * Book a slot. No account needed.
   *
   * The visitor gives the details needed to reach them and nothing else —
   * the same bargain the previous flow struck. Public, so this goes straight
   * to the back end rather than through the authenticated proxy.
   */
  book: async (params: {
    /** Omit for the E-Consultation with the Qanoune team. */
    professionalId?: UUID
    consultationTypeId: UUID
    startAt: string
    timezone: string
    firstName: string
    lastName: string
    email: string
    phone?: string
    /** Decides SATIM in dinars against Stripe in euros. */
    country?: string
    /** "Objet de la consultation" — the form's one-line summary. */
    subject?: string
    clientNote?: string
    returnUrl: string
    failUrl: string
  }): Promise<HeldSlot> => {
    try {
      const { data } = await client.post('/appointments/book', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'La réservation n’a pas abouti')
    }
  },

  /**
   * Attach documents to a booking that has just been held.
   *
   * Ordered hold → attach → pay, so the files always have a booking to hang
   * off. Authorised by the booking token in a header rather than the query
   * string: a query string ends up in access logs and Referer headers, and this
   * token is the whole of the authorisation.
   *
   * Uses fetch rather than the axios client because the body is multipart —
   * letting the browser set its own boundary is what makes it parseable.
   */
  uploadAttachments: async (params: {
    appointmentId: UUID
    token: string
    files: File[]
  }): Promise<AppointmentAttachment[]> => {
    const form = new FormData()
    params.files.forEach((file) => form.append('files', file))

    const base = process.env.NEXT_PUBLIC_BACKEND_URL ?? ''
    const res = await fetch(
      `${base}/appointments/${params.appointmentId}/attachments`,
      {
        method: 'POST',
        headers: { 'x-booking-token': params.token },
        body: form,
      },
    )

    const body = await res.text()
    const parsed = body ? JSON.parse(body) : null

    if (!res.ok) {
      throw new BookingError(
        messageFrom(parsed, 'Le téléversement a échoué'),
        res.status,
      )
    }
    return (parsed?.list ?? []) as AppointmentAttachment[]
  },

  /** Cancel from the link given to whoever booked. No account needed. */
  cancelByToken: async (
    token: string,
    reason?: string,
  ): Promise<{ appointment: Appointment; refundDue: boolean }> => {
    try {
      const { data } = await client.post('/appointments/cancel', {
        token,
        reason,
      })
      return data
    } catch (error) {
      throw asBookingError(error, 'L’annulation n’a pas abouti')
    }
  },

  /** The visitor's own bookings. Requires an account. */
  mine: async (): Promise<Appointment[]> => {
    const data = (await proxied('appointments/mine')) as {
      list?: Appointment[]
    }
    return data.list ?? []
  },

  /** Cancel one of the visitor's own bookings. */
  cancel: async (
    appointmentId: UUID,
    reason?: string,
  ): Promise<{ appointment: Appointment; refundDue: boolean }> =>
    proxied(`appointments/${appointmentId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }) as Promise<{ appointment: Appointment; refundDue: boolean }>,
}

export default BookingAPI
