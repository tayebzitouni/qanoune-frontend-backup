import React, { useMemo, useState } from 'react'
import {
  LuCreditCard,
  LuDownload,
  LuReceipt,
  LuSparkles,
  LuWallet,
} from 'react-icons/lu'

import SpaceAPI, { AccountSpace } from '@/api/space.api'
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  INPUT,
  Pills,
  SearchField,
  StatCard,
} from '@/components/Lv/ui'
import { downloadCsv, frenchNumber, toCsv } from '@/components/Space/csv'
import {
  GATEWAY_LABELS,
  frenchDate,
  frenchDateTime,
  money,
  moneyTotals,
  statusLabel,
} from '@/components/Space/format'
import { LedgerRow } from '@/components/Space/parts'
import RefundAction, { useRefunds } from '@/components/Space/RefundAction'

type Tab = 'payments' | 'subscriptions'

const STATUSES = ['paid', 'pending', 'failed', 'refunded']

type Props = {
  space: AccountSpace
  onOpenConsultation: (appointmentId: string) => void
}

/**
 * What the client paid: each payment with its invoice and, for a consultation,
 * a link to it (where the refund position is spelled out); and the periods of
 * their subscription. Filterable, and exportable for their own records.
 */
const PaymentsSection = ({ space, onOpenConsultation }: Props) => {
  const [tab, setTab] = useState<Tab>('payments')
  const { byPayment, reload: reloadRefunds } = useRefunds()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return space.payments.filter(
      (payment) =>
        (!status || payment.status === status) &&
        (!needle ||
          `${payment.label} ${payment.orderReference}`
            .toLowerCase()
            .includes(needle)),
    )
  }, [space.payments, search, status])

  const exportCsv = () =>
    downloadCsv(
      `mes-paiements-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        [
          'Date',
          'Libellé',
          'Passerelle',
          'Statut',
          'Montant',
          'Devise',
          'Référence',
        ],
        shown.map((payment) => [
          payment.paidAt || payment.createdAt,
          payment.label,
          GATEWAY_LABELS[payment.gateway] ?? payment.gateway,
          statusLabel(payment.status),
          frenchNumber(payment.amount),
          payment.currency,
          payment.orderReference,
        ]),
      ),
    )

  return (
    <>
      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard
          icon={<LuWallet />}
          value={moneyTotals(space.summary.totalPaid)}
          label='Total réglé'
        />
        <StatCard
          icon={<LuCreditCard />}
          value={space.payments.length}
          label='Paiements'
        />
        <StatCard
          icon={<LuSparkles />}
          value={space.subscriptions.length}
          label='Périodes d’abonnement'
        />
      </div>

      <div className='my-6'>
        <Pills<Tab>
          label='Paiements et abonnements'
          value={tab}
          onChange={setTab}
          options={[
            {
              value: 'payments',
              label: 'Paiements',
              count: space.payments.length,
            },
            {
              value: 'subscriptions',
              label: 'Abonnements',
              count: space.subscriptions.length,
            },
          ]}
        />
      </div>

      {tab === 'payments' && (
        <>
          <div className='mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_auto]'>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder='Libellé ou référence'
            />
            <label>
              <span className='sr-only'>Statut</span>
              <select
                className={INPUT}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value=''>Tous les statuts</option>
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {statusLabel(value)}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant='outline'
              disabled={!shown.length}
              onClick={exportCsv}
            >
              <LuDownload /> Exporter en CSV
            </Button>
          </div>

          <Card>
            {shown.length ? (
              <ul className='divide-y divide-border'>
                {shown.map((payment) => (
                  <LedgerRow
                    key={payment.id}
                    title={payment.label}
                    detail={`${frenchDateTime(payment.paidAt || payment.createdAt)} · ${
                      GATEWAY_LABELS[payment.gateway] ?? payment.gateway
                    } · réf. ${payment.orderReference}${
                      payment.refundedAt
                        ? ` · remboursé le ${frenchDate(payment.refundedAt)}`
                        : ''
                    }`}
                    status={payment.status}
                    amount={money(payment.amount, payment.currency)}
                    actions={
                      <>
                        {payment.appointmentId && (
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() =>
                              onOpenConsultation(
                                payment.appointmentId as string,
                              )
                            }
                          >
                            Consultation
                          </Button>
                        )}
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
                {search || status
                  ? 'Aucun paiement ne correspond à cette recherche.'
                  : 'Aucun paiement pour le moment.'}
              </EmptyState>
            )}
          </Card>

          <p className='mt-4 text-sm text-muted-foreground'>
            Un rendez-vous annulé au moins 24 h à l’avance ouvre une demande de
            remboursement que l’équipe Qanoune traite directement. Pour un
            paiement d’abonnement, vous pouvez demander un remboursement
            vous-même : l’équipe examine votre demande et vous répond. Le statut
            du paiement passe à « Remboursé » dès que c’est fait.
          </p>
        </>
      )}

      {tab === 'subscriptions' && (
        <Card title='Abonnements'>
          {space.subscriptions.length ? (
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
          ) : (
            <EmptyState icon={<LuSparkles />} title='Pas d’abonnement'>
              Vous n’avez pas encore d’abonnement.
            </EmptyState>
          )}
        </Card>
      )}
    </>
  )
}

export default PaymentsSection
