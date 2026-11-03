import { AdminAPI } from '@/api/admin.api'
import type { Tone } from '@/components/Lv/ui'

/*
 * Refund requests, from both sides. The person who paid reaches `refunds/my`; the
 * team reaches `refunds/admin`. Both go through the signed-in session proxy.
 */

export type RefundStatus =
  | 'pending'
  | 'in_review'
  | 'accepted'
  | 'refused'
  | 'refunded'
  | 'cancelled'

export const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  pending: 'En attente',
  in_review: 'En cours d’examen',
  accepted: 'Acceptée',
  refused: 'Refusée',
  refunded: 'Remboursée',
  cancelled: 'Annulée',
}

export const REFUND_STATUS_TONES: Record<RefundStatus, Tone> = {
  pending: 'warn',
  in_review: 'info',
  accepted: 'info',
  refused: 'danger',
  refunded: 'success',
  cancelled: 'muted',
}

export const OPEN_REFUND_STATUSES: RefundStatus[] = [
  'pending',
  'in_review',
  'accepted',
]

export const BANK_TYPE_LABELS: Record<string, string> = {
  ccp: 'CCP (Algérie Poste)',
  rip: 'RIP',
  rib: 'RIB (banque)',
}

export type RefundDocument = {
  id: string
  originalName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
}

export type RefundView = {
  id: string
  paymentId: string
  orderReference: string | null
  status: RefundStatus
  statusLabel: string
  reason: string
  /** Minor units (centimes, cents). */
  amount: number
  currency: string
  gateway: string
  kind: 'econsultation' | 'subscription' | 'other'
  appointmentId: string | null
  planSubscriptionId: string | null
  needsBankDetails: boolean
  bankHolderName: string | null
  bankType: string | null
  bankNumber: string | null
  decisionNote: string | null
  decidedAt: string | null
  refundedAt: string | null
  refundReference: string | null
  createdAt: string
  updatedAt: string
  requester: {
    accountId: string
    name: string
    type: string
    email: string | null
  }
  documents: RefundDocument[]
}

export type RefundStats = {
  total: number
  open: number
  byStatus: Record<string, number>
  byGateway: Record<string, { count: number; refunded: number }>
  amounts: {
    currency: string
    requested: number
    open: number
    refunded: number
  }[]
  thisMonth: { requested: number; refunded: number }
}

/** A refund may be asked for within this many days of paying. */
export const REFUND_WINDOW_DAYS = 14

/** The last day a refund can still be asked for, or null when the payment has no date. */
export const refundDeadline = (paidAt: string | null): Date | null =>
  paidAt ? new Date(Date.parse(paidAt) + REFUND_WINDOW_DAYS * 86_400_000) : null

/** "12 345 DZD" from minor units. */
export const minorMoney = (minor: number, currency: string): string =>
  `${(minor / 100).toLocaleString('fr-FR', {
    maximumFractionDigits: 2,
  })} ${currency}`

/** Whether a payment's gateway cannot refund by itself (SATIM, dinars). */
export const needsBankDetails = (gateway: string, currency: string): boolean =>
  gateway === 'satim' || currency === 'DZD'

/**
 * A refund is asked for online only for a subscription payment (a client's plan,
 * or a cabinet's Access, Access Plus or Suits): a consultation already has its own
 * path (cancelling it, or the team's "Marquer remboursé"), and an event has none yet.
 */
export const isSubscriptionPayment = (
  planSubscriptionId: string | null | undefined,
): boolean => Boolean(planSubscriptionId)

export const RefundAPI = {
  mine: () => AdminAPI.get<RefundView[]>('refunds/my'),
  create: (form: FormData) =>
    AdminAPI.form<RefundView>('refunds/my', form, 'POST'),
  complete: (id: string, form: FormData) =>
    AdminAPI.form<RefundView>(`refunds/my/${id}`, form, 'PUT'),
  cancel: (id: string) =>
    AdminAPI.put<RefundView>(`refunds/my/${id}/cancel`, {}),
  removeDocument: (id: string, documentId: string) =>
    AdminAPI.del(`refunds/my/${id}/documents/${documentId}`),
  documentUrl: (id: string, documentId: string) =>
    `/api/admin-proxy/refunds/my/${id}/documents/${documentId}`,

  admin: {
    list: (params: {
      status?: string
      gateway?: string
      kind?: string
      q?: string
      page?: number
      limit?: number
    }) =>
      AdminAPI.get<{ list: RefundView[]; count: number }>(
        'refunds/admin',
        params,
      ),
    stats: () => AdminAPI.get<RefundStats>('refunds/admin/stats'),
    /**
     * The team opens a request itself, for a subscription payment someone told
     * them about outside the site. `markRefunded` records it as already done.
     */
    create: (body: {
      paymentId: string
      reason: string
      bankHolderName?: string
      bankType?: string
      bankNumber?: string
      markRefunded?: boolean
      refundReference?: string
      note?: string
    }) => AdminAPI.post<RefundView>('refunds/admin', body),
    /** The team attaches a document (typically the reçu of the transfer or refund). */
    addDocuments: (id: string, files: File[]) => {
      const form = new FormData()
      files.forEach((file) => form.append('files', file))
      return AdminAPI.form<RefundView>(
        `refunds/admin/${id}/documents`,
        form,
        'POST',
      )
    },
    get: (id: string) => AdminAPI.get<RefundView>(`refunds/admin/${id}`),
    decide: (
      id: string,
      body: { status: RefundStatus; note?: string; refundReference?: string },
    ) => AdminAPI.put<RefundView>(`refunds/admin/${id}/status`, body),
    documentUrl: (id: string, documentId: string) =>
      `/api/admin-proxy/refunds/admin/${id}/documents/${documentId}`,
  },
}
