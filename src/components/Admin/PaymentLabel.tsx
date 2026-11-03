import Link from 'next/link'
import React from 'react'

import type { AdminPayment } from '@/api/admin.api'
import { REFUND_STATUS_TONES, RefundStatus } from '@/api/refund.api'
import { Badge } from '@/components/Lv/ui'
import { frenchDate } from '@/components/Space/format'

/**
 * What a payment bought, as the team reads it in a ledger: a plan links to that
 * subscription's detail (Abonnements), and a refund on the payment shows under it
 * — its state and date — and leads to that request (Remboursements).
 */
const PaymentLabel = ({
  payment,
  refundOnly,
}: {
  payment: AdminPayment
  /** Inside the subscription's own panel, the plan needs no link to itself. */
  refundOnly?: boolean
}) => (
  <div>
    {!refundOnly &&
      (payment.planSubscriptionId ? (
        <Link href={`/admin/abonnements?id=${payment.planSubscriptionId}`}>
          <a className='font-medium text-primary hover:underline'>
            {payment.label}
          </a>
        </Link>
      ) : (
        payment.label
      ))}
    {payment.refund && (
      <div className='mt-1 flex flex-wrap items-center gap-2 text-xs'>
        <Link href={`/admin/remboursements?open=${payment.refund.id}`}>
          <a className='font-medium text-primary hover:underline'>
            Remboursement
          </a>
        </Link>
        <Badge
          tone={
            REFUND_STATUS_TONES[payment.refund.status as RefundStatus] ??
            'muted'
          }
        >
          {payment.refund.statusLabel}
        </Badge>
        <span className='text-muted-foreground'>
          {frenchDate(payment.refund.refundedAt ?? payment.refund.createdAt)}
        </span>
      </div>
    )}
  </div>
)

export default PaymentLabel
