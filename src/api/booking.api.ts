import client from '@/axios'

import {
  Appointment,
  AppointmentAttachment,
  BookingConfirmation,
  ConsultationType,
  GatewayChoice,
  HeldSlot,
  PurchaseView,
  ScheduleInfo,
  Slot,
} from './models/booking'
import { UUID } from './models/common'

export type MessageThreadReply = {
  id: UUID
  body: string
  authorRole: 'professional' | 'client'
  authorName: string
  createdAt: string
}

export type ProfessionalInboxMessage = {
  id: UUID
  reference: string
  subject: string
  body: string
  senderFirstName: string
  senderLastName: string
  senderEmail: string
  senderCountry?: string | null
  senderCity?: string | null
  senderPhone?: string | null
  createdAt: string
  replies?: MessageThreadReply[]
}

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
  // A bare {fr, en} body (what several routes answer) carries the text itself.
  const direct = body as { fr?: unknown; message?: unknown } | null
  if (direct && typeof direct.fr === 'string' && direct.fr) return direct.fr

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

/**
 * Safe frontend-only data for the explicit local preview mode.
 *
 * Production and staging never enter this branch. It lets the booking form be
 * reviewed without pointing a temporary public tunnel at a real backend, while
 * `book` below still refuses to create or charge anything.
 */
const localPreview = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true'
const LOCAL_ECONSULTATION: ConsultationType = {
  id: '00000000-0000-4000-8000-00000000e001',
  name: 'E-Consultation de qualification',
  description:
    "Un échange de 30 minutes avec un conseiller de l'équipe Qanoune.",
  durationMinutes: 30,
  priceAmount: 2900,
  currency: 'EUR',
  priceAmountDzd: 800000,
}

const localPreviewSlots = (from: Date, to: Date): Slot[] => {
  const slots: Slot[] = []
  const cursor = new Date(from)
  cursor.setUTCHours(0, 0, 0, 0)

  while (cursor < to && slots.length < 36) {
    // Match the platform schedule: Sunday to Thursday.
    if ([0, 1, 2, 3, 4].includes(cursor.getUTCDay())) {
      for (const hour of [9, 11, 14]) {
        const start = new Date(cursor)
        start.setUTCHours(hour, 0, 0, 0)
        if (start > from && start < to) {
          const end = new Date(start.getTime() + 30 * 60 * 1000)
          slots.push({ start: start.toISOString(), end: end.toISOString() })
        }
      }
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }

  return slots
}

/** Calls through the Next proxy, which holds the token. */
export const proxied = async (
  path: string,
  init: RequestInit = {},
): Promise<unknown> => {
  const res = await fetch(`/api/booking/${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  })

  const body = await res.text()
  // An error does not always come as JSON (a permission refusal is plain text),
  // so a body that is not JSON is read as the message itself.
  let parsed: unknown = null
  try {
    parsed = body ? JSON.parse(body) : null
  } catch {
    if (res.ok)
      throw new BookingError('Réponse inattendue du serveur', res.status)
    parsed = body
  }

  if (!res.ok) {
    throw new BookingError(
      res.status === 403
        ? 'Vous n’avez pas accès à cette action.'
        : messageFrom(parsed, 'Une erreur est survenue'),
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
    if (localPreview && !professionalId) return [LOCAL_ECONSULTATION]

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
    if (localPreview && !params.professionalId) {
      return localPreviewSlots(params.from, params.to)
    }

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
  ): Promise<BookingConfirmation> => {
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
   * What happened to a plan, subscription or E-Orientation payment, once the
   * payer is back. Public and read-only: keyed by the order reference the
   * gateway returns, and the server settles only what the gateway confirmed.
   */
  getPurchase: async (orderReference: string): Promise<PurchaseView> => {
    try {
      const { data } = await client.get('/payments/purchase', {
        params: { orderReference },
      })
      return data
    } catch (error) {
      throw asBookingError(error, 'Impossible de retrouver ce paiement')
    }
  },

  /**
   * The confirmation of a booking, read back with the key the payer holds: the
   * order reference a gateway returned, or the cancellation token of a booking
   * that cost nothing. Read-only — it settles nothing.
   */
  getConfirmation: async (
    key: { orderReference: string } | { token: string },
  ): Promise<BookingConfirmation> => {
    try {
      const { data } = await client.get('/appointments/confirmation', {
        params: key,
      })
      return data
    } catch (error) {
      throw asBookingError(error, 'Impossible de retrouver ce rendez-vous')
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
    if (localPreview) {
      throw new BookingError(
        'Prévisualisation locale : aucune réservation ni aucun paiement réel n’a été envoyé.',
        503,
      )
    }

    try {
      const { data } = await client.post('/appointments/book', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'La réservation n’a pas abouti')
    }
  },

  /**
   * Book in the order "describe, pay, then choose the time". No account needed.
   *
   * The same details as `book`, minus the slot: the appointment exists without
   * one, the payer is sent to pay, and the time is chosen afterwards from the
   * personal link (see `getScheduleInfo` / `schedule`). Public, so it goes
   * straight to the back end.
   */
  request: async (params: {
    idempotencyKey?: string
    /** Omit for the E-Consultation with the Qanoune team. */
    professionalId?: UUID
    consultationTypeId: UUID
    timezone: string
    firstName: string
    lastName: string
    email: string
    phone?: string
    /** Decides SATIM in dinars against Mollie in euros. */
    country?: string
    /** "Objet de la consultation" — the form's one-line summary. */
    subject?: string
    clientNote?: string
    returnUrl: string
    failUrl: string
  }): Promise<HeldSlot> => {
    if (localPreview) {
      throw new BookingError(
        'Prévisualisation locale : aucune réservation ni aucun paiement réel n’a été envoyé.',
        503,
      )
    }

    try {
      const { data } = await client.post('/appointments/request', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'La réservation n’a pas abouti')
    }
  },

  /**
   * The same booking, as the signed-in client or cabinet: it is tied to their own
   * space (no identity to type) and a subscription that still covers consultations
   * pays for it, so no payment is asked.
   */
  requestMine: async (params: {
    idempotencyKey?: string
    useIncludedCredit?: boolean
    consultationTypeId: UUID
    timezone: string
    country?: string
    subject?: string
    clientNote?: string
    returnUrl: string
    failUrl: string
  }): Promise<HeldSlot> =>
    (await proxied('appointments/request-mine', {
      method: 'POST',
      body: JSON.stringify(params),
    })) as HeldSlot,

  /** Whether an address already has a space (sign in, or use another one). Public. */
  emailHasAccount: async (email: string): Promise<boolean> => {
    try {
      const { data } = await client.get('/appointments/email-status', {
        params: { email },
      })
      return Boolean(data?.hasAccount)
    } catch {
      // Not knowing is not a reason to stop: the booking itself answers again.
      return false
    }
  },

  /** What the slot picker needs, from the personal link. No account needed. */
  getScheduleInfo: async (token: string): Promise<ScheduleInfo> => {
    try {
      const { data } = await client.get('/appointments/schedule-info', {
        params: { token },
      })
      return data
    } catch (error) {
      throw asBookingError(error, 'Ce lien n’est plus valide')
    }
  },

  /**
   * Describe the need of a booking that is already paid — the step between
   * payment and the slot picker. No account needed: the token is the key.
   */
  submitNeed: async (params: {
    token: string
    subject: string
    clientNote?: string
  }): Promise<ScheduleInfo> => {
    try {
      const { data } = await client.post('/appointments/need', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'Votre demande n’a pas pu être enregistrée')
    }
  },

  /**
   * Choose the time of a booking that is already paid.
   *
   * On success the booking is confirmed: the Google Meet link and the
   * confirmation e-mail are produced by this call, server-side.
   */
  schedule: async (params: {
    token: string
    startAt: string
    timezone: string
  }): Promise<BookingConfirmation> => {
    try {
      const { data } = await client.post('/appointments/schedule', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'Le créneau n’a pas pu être réservé')
    }
  },

  /**
   * Move a confirmed consultation to another time, from its personal link.
   *
   * The server re-checks the time against the diary and the rules, replaces the
   * Meet room and tells both people which time now applies.
   */
  reschedule: async (params: {
    token: string
    startAt: string
    timezone: string
  }): Promise<BookingConfirmation & { previousStartAt?: string }> => {
    try {
      const { data } = await client.post('/appointments/reschedule', params)
      return data
    } catch (error) {
      throw asBookingError(error, 'Le rendez-vous n’a pas pu être déplacé')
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
    let parsed: unknown = null
    try {
      parsed = body ? JSON.parse(body) : null
    } catch {
      // A plain-text answer (a proxy or server error): shown as it is if short.
      parsed = body
    }

    if (!res.ok) {
      throw new BookingError(
        messageFrom(parsed, 'Le téléversement a échoué'),
        res.status,
      )
    }
    return ((parsed as { list?: unknown[] } | null)?.list ??
      []) as AppointmentAttachment[]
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

  /** Appointments received by the signed-in professional. */
  professional: async (): Promise<Appointment[]> => {
    const data = (await proxied('appointments/professional')) as {
      list?: Appointment[]
    }
    return data.list ?? []
  },

  /** Messages sent from the public Annuaire to the signed-in cabinet. */
  professionalMessages: async (): Promise<ProfessionalInboxMessage[]> => {
    const data = (await proxied('professional-messages/mine')) as {
      list?: ProfessionalInboxMessage[]
    }
    return data.list ?? []
  },

  /** The cabinet answers inside the app (not by mailto). */
  replyToProfessionalMessage: async (
    messageId: UUID,
    body: string,
  ): Promise<MessageThreadReply> => {
    const data = (await proxied(`professional-messages/${messageId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    })) as { reply?: MessageThreadReply }
    if (!data.reply) throw new BookingError('Réponse impossible.', 500)
    return data.reply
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
