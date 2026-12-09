import { UUID } from './common'

/** A bookable consultation: what it is, how long, what it costs. */
export type ConsultationType = {
  id: UUID
  name: string
  description: string | null
  durationMinutes: number
  /**
   * MINOR units — centimes, not dinars. The back end stores money this way
   * because neither gateway accepts anything else, and the front formats it
   * rather than converting: prices are shown in the currency actually charged.
   */
  priceAmount: number
  currency: string
  /**
   * The dinar price, in centimes, or null when the offering is not sold in
   * dinars. Shown instead of `priceAmount` once the billing country routes to
   * SATIM, so an Algerian client sees the figure actually charged.
   */
  priceAmountDzd: number | null
}

/** A free slot, as ISO instants. */
export type Slot = {
  start: string
  end: string
}

export type AppointmentStatus =
  | 'pending_payment'
  /** Paid, and the client has still to choose the day and the hour. */
  | 'awaiting_slot'
  | 'confirmed'
  | 'cancelled'
  | 'expired'
  | 'payment_failed'
  | 'completed'

export type Appointment = {
  id: UUID
  /** Null while a paid booking is waiting for its slot. */
  startAt: string | null
  endAt: string | null
  timezone: string
  status: AppointmentStatus
  priceAmount: number
  currency: string
  meetLink: string | null
  holdExpiresAt: string | null
  cancellationToken?: string | null
  /** "Objet de la consultation" — the form's one-line summary. */
  subject: string | null
  clientNote: string | null
  cancelledAt: string | null
  consultationType?: ConsultationType
  professionalAccount?: { id: UUID; firstName?: string; lastName?: string }
  clientAccount?: { id: UUID; firstName?: string; lastName?: string }
}

export type HeldSlot = {
  appointment: Appointment
  /** Where to send the payer. Null when nothing is owed. */
  redirectUrl: string | null
  holdExpiresAt: string | null
  /**
   * The only way back to this booking. Nobody signed in, so there is no
   * account to look it up from — this is what the cancellation link carries.
   */
  cancellationToken: string | null
  /**
   * Set when nothing was owed (an included consultation): the booking is already
   * paid and the next step is to choose the time with this token.
   */
  slotToken?: string | null
}

/** Which gateway serves this account, decided from its country. */
export type GatewayChoice = {
  gateway: 'satim' | 'stripe'
  currency: 'DZD' | 'EUR'
  reason: string
  countryCode: string | null
  /**
   * Whether a payment can actually complete through that gateway.
   *
   * SATIM is not driven from the booking flow yet, so an Algerian client must be
   * told before filling the form rather than refused at the end.
   */
  available?: boolean
}

/**
 * What a paid booking is summarised as — one object behind the confirmation
 * page, the e-mail and the e-mail preview, built server-side so none of them can
 * disagree about the time, the price or the link.
 */
export type ConfirmationSummary = {
  serviceName: string
  format: string
  startAt: string
  endAt: string
  timezone: string
  /** "lun. 3 août à 16:30" */
  startLabel: string
  /** "lundi 3 août 2026 à 16:30" */
  longStartLabel: string
  /** "heure d’Alger" */
  zoneLabel: string
  /** "29 €" */
  paidLabel: string
  /** The other currency of the tariff, e.g. "8 000 DZD". */
  otherLabel: string | null
  meetLink: string | null
  calendarUrl: string
  clientEmail: string | null
  /** A confirmation was handed to the mail server — never assumed. */
  emailSent: boolean
  firstName: string | null
  cancellationToken: string | null
  /** Nothing was charged. */
  free: boolean
}

/** The confirmation e-mail, rendered exactly as it was sent. */
export type ConfirmationEmail = {
  subject: string
  html: string
  text: string
}

export type BookingConfirmation = {
  status: string
  appointmentId: UUID | null
  /**
   * The personal key to the slot picker. Only present while the booking is paid
   * and still waiting for its time.
   */
  slotToken?: string | null
  meetLink: string | null
  /** Null until the booking is actually confirmed. */
  confirmation: {
    summary: ConfirmationSummary
    email: ConfirmationEmail
  } | null
}

/**
 * What a payer is told after buying a plan, a subscription or the
 * E-Orientation — built server-side, like the consultation summary.
 */
export type PurchaseSummary = {
  kind: 'professional-plan' | 'client-subscription' | 'orientation' | 'suits'
  headline: string
  planName: string
  /** The plan's stable name (plan-oustad…). */
  planSlug: string
  paidLabel: string
  periodLabel: string | null
  isRecurring: boolean
  /** Consultations a client subscription includes, when it includes any. */
  includedConsultations: number | null
  /** The professional's profile waits for administrator approval. */
  awaitsApproval: boolean
  nextPath: string
  nextLabel: string
}

export type PurchaseView = {
  status: 'paid' | 'pending' | 'failed'
  summary: PurchaseSummary | null
  /** For a refused payment: what to pay again. */
  retry?: {
    planId: string
    planName: string
    planSlug: string
    kind: 'professional-plan' | 'client-subscription' | 'orientation' | 'suits'
    /** Opened at the payment page: there is no account, so paying again starts there. */
    registration: boolean
    /** An unpaid Access Plus sign-up: its account was removed, the form starts again. */
    accountRemoved?: boolean
  } | null
  /** The key to the form that finishes a registration this payment opened. */
  registrationToken?: string | null
  /** Mollie status when the payment did not settle: canceled, expired, failed… */
  gatewayStatus?: string | null
}

/** What the slot picker needs to know about a paid, unscheduled booking. */
export type ScheduleInfo = {
  appointmentId: UUID
  status: AppointmentStatus
  consultationTypeId: UUID
  serviceName: string
  durationMinutes: number
  /** Null for the Qanoune team's own diary. */
  professionalAccountId: UUID | null
  timezone: string
  firstName: string | null
  startAt: string | null
  meetLink: string | null
  /**
   * "Objet de la consultation". Null until the client has described their need —
   * which happens after payment and before the slot is chosen. Its presence is
   * what tells /rendez-vous/besoin and /rendez-vous/creneau apart.
   */
  subject: string | null
}

/** A document the client attached to their booking. */
export type AppointmentAttachment = {
  id: UUID
  originalName: string
  mimeType: string
  sizeBytes: number
  createdAt?: string
}
