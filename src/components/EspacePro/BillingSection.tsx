import React from 'react'
import {
  LuCheckCircle,
  LuClock3,
  LuCreditCard,
  LuReceipt,
} from 'react-icons/lu'

import SpaceAPI, { AccountSpace } from '@/api/space.api'
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  StatCard,
} from '@/components/Lv/ui'
import {
  GATEWAY_LABELS,
  frenchDate,
  frenchDateTime,
  money,
  moneyTotals,
} from '@/components/Space/format'
import { LedgerRow } from '@/components/Space/parts'
import RefundAction, { useRefunds } from '@/components/Space/RefundAction'

type Props = {
  space: AccountSpace | null
  /** The cabinet is on its free trial, so "no payment" is expected. */
  trial: boolean
}

/**
 * What the cabinet pays Qanoune: its plan, what it paid for it, the receipts and
 * the history of its plans.
 *
 * Nothing about the clients' payments is shown here: a client does not pay the
 * cabinet through Qanoune, so the cabinet has no takings, no client refunds and
 * no client ledger to read.
 */
const BillingSection = ({ space, trial }: Props) => {
  const { byPayment, reload: reloadRefunds } = useRefunds()

  return (
    <>
      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard
          icon={<LuCreditCard />}
          value={space?.subscription?.planDisplayName || '—'}
          label='Formule actuelle'
        />
        <StatCard
          icon={<LuClock3 />}
          value={frenchDate(space?.subscription?.expireAt)}
          label='Prochaine échéance'
        />
        <StatCard
          icon={<LuCheckCircle />}
          value={moneyTotals(space?.summary.totalPaid)}
          label='Total réglé à Qanoune'
        />
      </div>

      <div className='mt-6 space-y-6'>
        <Card
          title='Paiements de mon abonnement'
          action={<Badge tone='info'>{space?.payments.length ?? 0}</Badge>}
        >
          {space?.payments.length ? (
            <ul className='divide-y divide-border'>
              {space.payments.map((payment) => (
                <LedgerRow
                  key={payment.id}
                  title={payment.label}
                  detail={`${frenchDateTime(payment.paidAt || payment.createdAt)} · ${
                    GATEWAY_LABELS[payment.gateway] ?? payment.gateway
                  } · ${payment.orderReference}`}
                  status={payment.status}
                  amount={money(payment.amount, payment.currency)}
                  actions={
                    <>
                      {['paid', 'refunded'].includes(payment.status) && (
                        <ButtonLink
                          size='sm'
                          variant='outline'
                          external
                          href={SpaceAPI.invoiceUrl(payment.id)}
                        >
                          <LuReceipt /> Reçu
                        </ButtonLink>
                      )}
                      <RefundAction
                        payment={payment}
                        request={byPayment.get(payment.id)}
                        onChanged={reloadRefunds}
                      />
                    </>
                  }
                />
              ))}
            </ul>
          ) : (
            <EmptyState icon={<LuCreditCard />} title='Aucun paiement'>
              {trial
                ? 'Votre période d’essai est gratuite : aucun règlement n’est enregistré.'
                : 'Vos règlements apparaîtront ici.'}
            </EmptyState>
          )}
        </Card>

        {space && space.subscriptions.length > 0 && (
          <Card title='Historique des formules'>
            <ul className='divide-y divide-border'>
              {space.subscriptions.map((item) => (
                <LedgerRow
                  key={item.id}
                  title={item.planDisplayName || item.planName || '—'}
                  detail={`${frenchDate(item.startAt)} → ${frenchDate(item.expireAt)}${
                    item.isRecurring ? ' · renouvelable' : ''
                  }`}
                  status={item.status}
                  amount={money(item.amount, item.currency)}
                />
              ))}
            </ul>
          </Card>
        )}

        <p className='text-sm text-muted-foreground'>
          Pour changer de formule,{' '}
          <a
            className='font-medium text-primary hover:underline'
            href='mailto:contact@qanoune.com?subject=Changer%20de%20formule'
          >
            écrivez à l’équipe Qanoune
          </a>
          .
        </p>
      </div>
    </>
  )
}

export default BillingSection
