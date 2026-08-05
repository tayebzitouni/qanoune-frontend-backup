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
}

/** A free slot, as ISO instants. */
export type Slot = {
  start: string
  end: string
}

export type AppointmentStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'cancelled'
  | 'expired'
  | 'payment_failed'
  | 'completed'

export type Appointment = {
  id: UUID
  startAt: string
  endAt: string
  timezone: string
  status: AppointmentStatus
  priceAmount: number
  currency: string
  meetLink: string | null
  holdExpiresAt: string | null
  cancellationToken?: string | null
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
}

/** Which gateway serves this account, decided from its country. */
export type GatewayChoice = {
  gateway: 'satim' | 'stripe'
  currency: 'DZD' | 'EUR'
  reason: string
  countryCode: string | null
}
