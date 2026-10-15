import { BookingError, proxied } from './booking.api'

/**
 * The signed-in person's own space, as the back end reads it.
 *
 * One reading serves the client space, the cabinet space and the admin
 * dashboard (`/space/account/:id`), so what an admin changes — activating a
 * subscription, completing a booking, marking a refund — is exactly what shows
 * here. Money is in MAJOR units (the API converts from cents).
 */

export type SpaceAppointment = {
  id: string
  /** 'client' when the person booked it, 'professional' when it was booked with them. */
  side: 'client' | 'professional'
  status: string
  startAt: string
  endAt: string
  timezone: string
  subject: string | null
  consultationType: string | null
  counterpart: string
  priceAmount: number
  currency: string
  meetLink: string | null
  createdAt: string
}

export type SpacePayment = {
  id: string
  kind: 'appointment' | 'subscription' | 'other'
  label: string
  gateway: string
  status: string
  amount: number
  currency: string
  orderReference: string
  failureReason: string | null
  createdAt: string
  paidAt: string | null
  refundedAt: string | null
}

export type SpaceSubscription = {
  id: string
  planName: string | null
  planDisplayName: string | null
  status: string
  amount: number
  currency: string
  paymentMethod: string
  isRecurring: boolean
  startAt: string | null
  expireAt: string | null
  canceledAt: string | null
  usable: boolean
  createdAt: string
}

export type AccountSpace = {
  account: {
    id: string
    type: string
    firstName: string
    lastName: string
    email: string | null
    phone: string | null
    city: string | null
    country: string | null
    profession: string | null
    isConfirmed: boolean
    isActivated: boolean
    memberSince: string
  }
  subscription: {
    id: string
    planName: string | null
    planDisplayName: string | null
    startAt: string | null
    expireAt: string | null
    amount: number
    currency: string
    isRecurring: boolean
  } | null
  allowance: { total: number; used: number; remaining: number }
  orientationUnlocked: boolean
  summary: {
    upcoming: number
    completed: number
    cancelled: number
    totalPaid: Record<string, number>
  }
  appointments: SpaceAppointment[]
  payments: SpacePayment[]
  subscriptions: SpaceSubscription[]
}

export type WeeklyHour = {
  /** 0 = Sunday … 6 = Saturday. */
  dayOfWeek: number
  startTime: string
  endTime: string
}

export type WeeklyHours = { timezone: string; hours: WeeklyHour[] }

export type DocumentKind = 'identity' | 'professional'

const SpaceAPI = {
  mine: async (): Promise<AccountSpace> =>
    (await proxied('space/mine')) as AccountSpace,

  hours: async (): Promise<WeeklyHours> =>
    (await proxied('space/hours')) as WeeklyHours,

  saveHours: async (hours: WeeklyHour[]): Promise<WeeklyHours> =>
    (await proxied('space/hours', {
      method: 'PUT',
      body: JSON.stringify({ hours }),
    })) as WeeklyHours,

  /** Send one verification document. The account goes back to "to confirm". */
  uploadDocument: async (kind: DocumentKind, file: File): Promise<void> => {
    const form = new FormData()
    form.append('document', file)

    const res = await fetch(`/api/account/document/${kind}`, {
      method: 'POST',
      body: form,
    })
    if (res.ok) return

    let message = 'Le document n’a pas pu être envoyé'
    try {
      const body = await res.json()
      const raw = typeof body === 'string' ? body : body?.message
      if (typeof raw === 'string') {
        try {
          const parsed = JSON.parse(raw)
          message = parsed.fr || parsed.en || message
        } catch {
          if (raw.length < 200) message = raw
        }
      }
    } catch {
      // keep the generic message
    }
    throw new BookingError(message, res.status)
  },
}

export default SpaceAPI
