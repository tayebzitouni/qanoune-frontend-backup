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
  /** Null while a paid booking is waiting for its slot ('awaiting_slot'). */
  startAt: string | null
  endAt: string | null
  timezone: string
  subject: string | null
  consultationType: string | null
  counterpart: string
  /**
   * What the client paid, on the client's side of a consultation only. A cabinet
   * is paid nothing through Qanoune: on its side these are null.
   */
  priceAmount: number | null
  currency: string | null
  meetLink: string | null
  /**
   * The key to the slot picker, for a client's own 'awaiting_slot' booking:
   * /rendez-vous/creneau?annulation=<slotToken>. Null in every other case.
   */
  slotToken?: string | null
  /**
   * The key to move a confirmed consultation, for the client who owns it while
   * the rules still allow it: /rendez-vous/modifier?annulation=<rescheduleToken>.
   */
  rescheduleToken?: string | null
  /** The compte rendu the cabinet shared with the client (null until it has). */
  summary?: string | null
  /** A consultation with the Qanoune team (no cabinet assigned): the kind a subscription's credits pay for. */
  team?: boolean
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
  /** The consultation this paid for, when it paid for one. */
  appointmentId?: string | null
  planSubscriptionId?: string | null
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

export type NotificationItem = {
  id: string
  type: string
  title: string
  body: string | null
  /** A path on the site. */
  link: string | null
  read: boolean
  createdAt: string
}

export type NotificationList = { list: NotificationItem[]; unread: number }

export type RefundState = {
  state: 'eligible' | 'due' | 'not_due' | 'done'
  cutoffHours: number
  refundableUntil: string | null
  message: string
}

/** One consultation, as the signed-in side may see it. */
export type ConsultationView = {
  id: string
  viewer: 'client' | 'professional' | 'admin'
  status: string
  startAt: string | null
  endAt: string | null
  timezone: string
  subject: string | null
  clientNote: string | null
  consultation: {
    id: string | null
    name: string
    durationMinutes: number | null
  }
  /** The cabinet's account; null for a consultation with the platform's team. */
  professionalAccountId: string | null
  /** Null for a cabinet: it is paid nothing through Qanoune. */
  price: { amount: number; currency: string } | null
  meetLink: string | null
  /** The compte rendu both sides read. */
  summary: string | null
  cancellation: { at: string; reason: string | null } | null
  client: {
    name: string
    email?: string | null
    phone?: string | null
    location: string | null
  }
  professional: {
    name: string
    profession: string | null
    location: string | null
  }
  payment: {
    id: string
    orderReference: string
    gateway: string
    status: string
    amount: number
    currency: string
    paidAt: string | null
    refundedAt: string | null
    invoiceAvailable: boolean
  } | null
  attachments: {
    id: string
    originalName: string
    mimeType: string
    sizeBytes: number
  }[]
  refund: RefundState | null
  /** Only present for the cabinet and the team. */
  professionalNotes?: string | null
  can: { editNotes: boolean; complete: boolean; cancel: boolean }
}

export type ClientSummary = {
  id: string
  name: string
  email: string | null
  phone: string | null
  location: string | null
  consultations: number
  upcoming: number
  lastConsultationAt: string | null
  nextConsultationAt: string | null
}

export type AccountSpace = {
  /**
   * A client who started buying a subscription and has not paid: the space shows
   * only the way back to the payment, nothing else.
   */
  awaitingPayment?: boolean
  /** What the account has, so the space shows only that. */
  counts?: { messages: number; events: number }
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
    /** What this account paid Qanoune. */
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

/** Post one file as multipart and turn the back end's refusal into words. */
const postFile = async (
  url: string,
  field: string,
  file: File,
): Promise<void> => {
  const form = new FormData()
  form.append(field, file)

  const res = await fetch(url, { method: 'POST', body: form })
  if (res.ok) return

  let message = 'Le fichier n’a pas pu être envoyé'
  try {
    const body = await res.json()
    const raw = typeof body === 'string' ? body : body?.message
    if (typeof body?.fr === 'string' && body.fr) message = body.fr
    else if (typeof raw === 'string') {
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
}

const SpaceAPI = {
  mine: async (): Promise<AccountSpace> =>
    (await proxied('space/mine')) as AccountSpace,

  /** The people this cabinet has consulted. */
  clients: async (): Promise<ClientSummary[]> =>
    ((await proxied('space/clients')) as { list: ClientSummary[] }).list,

  /** Where a payment's invoice opens (a printable page, in a new tab). */
  invoiceUrl: (paymentId: string): string =>
    `/api/booking/space/invoice/${paymentId}`,

  consultation: async (id: string): Promise<ConsultationView> =>
    (await proxied(`appointments/${id}/detail`)) as ConsultationView,

  /** The cabinet's private notes and/or the summary shared with the client. */
  saveNotes: async (
    id: string,
    notes: { professionalNotes?: string; consultationSummary?: string },
  ): Promise<ConsultationView> =>
    (await proxied(`appointments/${id}/notes`, {
      method: 'PUT',
      body: JSON.stringify(notes),
    })) as ConsultationView,

  complete: async (id: string): Promise<ConsultationView> =>
    (await proxied(`appointments/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({}),
    })) as ConsultationView,

  notifications: async (limit = 30): Promise<NotificationList> =>
    (await proxied(`notifications/mine?limit=${limit}`)) as NotificationList,

  readNotification: async (id: string): Promise<void> => {
    await proxied(`notifications/${id}/read`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  readAllNotifications: async (): Promise<void> => {
    await proxied('notifications/read-all', {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  hours: async (): Promise<WeeklyHours> =>
    (await proxied('space/hours')) as WeeklyHours,

  saveHours: async (hours: WeeklyHour[]): Promise<WeeklyHours> =>
    (await proxied('space/hours', {
      method: 'PUT',
      body: JSON.stringify({ hours }),
    })) as WeeklyHours,

  /** Send one verification document. The account goes back to "to confirm". */
  uploadDocument: async (kind: DocumentKind, file: File): Promise<void> =>
    postFile(`/api/account/document/${kind}`, 'document', file),

  /** Change the profile photo. */
  uploadAvatar: async (file: File): Promise<void> =>
    postFile('/api/account/avatar', 'avatar', file),
}

export default SpaceAPI
