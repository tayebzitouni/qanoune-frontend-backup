import Link from 'next/link'
import React from 'react'

import { AdminAPI, accountName, PaymentsLedger } from '@/api/admin.api'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import PaymentLabel from '@/components/Admin/PaymentLabel'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Card,
  Fact,
  Notice,
  SidePanel,
  Skeletons,
} from '@/components/Lv/ui'
import { frenchDate, money } from '@/components/Space/format'

/**
 * One subscription, as the team opens it from the payments ledger: who has it,
 * for how long, and every payment made for it — each with the refund (if any)
 * and a link to that refund request.
 */
const SubscriptionDetail = ({
  id,
  onClose,
}: {
  id: string
  onClose: () => void
}) => {
  const { data, error } = useAsync(
    () =>
      AdminAPI.get<PaymentsLedger>('space/payments', {
        subscriptionId: id,
        limit: 50,
      }),
    [id],
  )
  const payments = data?.list ?? []
  const first = payments[payments.length - 1]
  const subscription = payments.find((item) => item.subscription)?.subscription

  return (
    <SidePanel
      title='Détail de l’abonnement'
      subtitle={first ? first.label : undefined}
      onClose={onClose}
    >
      {error && <Notice tone='error'>{error}</Notice>}
      {!data && !error && <Skeletons count={4} />}
      {data && !payments.length && (
        <Notice tone='warn'>Aucun paiement n’est lié à cet abonnement.</Notice>
      )}
      {data && payments.length > 0 && (
        <>
          <Card title='Abonnement'>
            <dl className='grid gap-4 sm:grid-cols-2'>
              <Fact label='Personne'>
                {first.account ? (
                  <Link
                    href={`/admin/${first.account.type === 'PRO' ? 'cabinets' : 'clients'}/${first.account.id}`}
                  >
                    <a className='font-medium text-primary hover:underline'>
                      {accountName(first.account, '—')}
                    </a>
                  </Link>
                ) : (
                  '—'
                )}
              </Fact>
              <Fact label='Offre'>{first.label}</Fact>
              <Fact label='Statut'>
                {subscription ? (
                  <Badge tone={statusTone(subscription.status)}>
                    {statusLabel(subscription.status)}
                  </Badge>
                ) : (
                  '—'
                )}
              </Fact>
              <Fact label='Période'>
                {subscription
                  ? `${frenchDate(subscription.startAt)} → ${frenchDate(subscription.expireAt)}`
                  : '—'}
              </Fact>
            </dl>
          </Card>

          <Card title='Paiements de cet abonnement'>
            <ul className='space-y-3'>
              {payments.map((payment) => (
                <li
                  key={payment.id}
                  className='flex flex-wrap items-start justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                >
                  <div>
                    <p className='font-medium'>
                      {money(payment.amount, payment.currency)}{' '}
                      <span className='font-normal text-muted-foreground'>
                        · {frenchDate(payment.paidAt ?? payment.createdAt)}
                      </span>
                    </p>
                    <p className='font-mono text-xs text-muted-foreground'>
                      {payment.orderReference}
                    </p>
                    {payment.refund && (
                      <PaymentLabel payment={payment} refundOnly />
                    )}
                  </div>
                  <Badge tone={statusTone(payment.status)}>
                    {statusLabel(payment.status)}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </SidePanel>
  )
}

export default SubscriptionDetail
