import React, { useMemo, useState } from 'react'
import {
  LuCheckCircle,
  LuClock3,
  LuCreditCard,
  LuDownload,
  LuReceipt,
  LuWallet,
} from 'react-icons/lu'

import SpaceAPI, { AccountSpace, ReceivedPayment } from '@/api/space.api'
import {
  Badge,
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

type Tab = 'received' | 'subscription'

const STATUSES = ['paid', 'pending', 'failed', 'refunded']

type Props = {
  space: AccountSpace | null
  /** The cabinet is on its free trial, so "no payment" is expected. */
  trial: boolean
  onOpenConsultation: (appointmentId: string) => void
}

const refundTone = (status: string) =>
  status === 'refunded' ? ('danger' as const) : ('muted' as const)

/**
 * What the cabinet earns and what it pays.
 *
 * "Encaissements" are the payments clients made for this cabinet's consultations
 * (with who paid, the invoice and where a refund stands); "Mon abonnement" is
 * the cabinet's own plan and what it paid for it. Both come from the same
 * payment rows the client and the team read.
 */
const BillingSection = ({ space, trial, onOpenConsultation }: Props) => {
  const [tab, setTab] = useState<Tab>('received')
  const { byPayment, reload: reloadRefunds } = useRefunds()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const received = space?.received ?? []

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return received.filter(
      (payment) =>
        (!status || payment.status === status) &&
        (!needle ||
          `${payment.payer} ${payment.label} ${payment.orderReference}`
            .toLowerCase()
            .includes(needle)),
    )
  }, [received, search, status])

  const exportCsv = () => {
    downloadCsv(
      `encaissements-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        [
          'Date',
          'Client',
          'Consultation',
          'Passerelle',
          'Statut',
          'Montant',
          'Devise',
          'Référence',
        ],
        shown.map((payment) => [
          payment.paidAt || payment.createdAt,
          payment.payer,
          payment.label,
          GATEWAY_LABELS[payment.gateway] ?? payment.gateway,
          statusLabel(payment.status),
          frenchNumber(payment.amount),
          payment.currency,
          payment.orderReference,
        ]),
      ),
    )
  }

  const actionsFor = (payment: ReceivedPayment) => (
    <>
      {payment.appointmentId && (
        <Button
          size='sm'
          variant='outline'
          onClick={() => onOpenConsultation(payment.appointmentId as string)}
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
    </>
  )

  return (
    <>
      <div className='mb-6'>
        <Pills<Tab>
          label='Paiements'
          value={tab}
          onChange={setTab}
          options={[
            {
              value: 'received',
              label: 'Encaissements',
              count: received.length,
            },
            {
              value: 'subscription',
              label: 'Mon abonnement',
              count: space?.payments.length ?? 0,
            },
          ]}
        />
      </div>

      {tab === 'received' && (
        <>
          <div className='grid gap-4 sm:grid-cols-3'>
            <StatCard
              icon={<LuWallet />}
              value={moneyTotals(space?.summary.totalReceived)}
              label='Encaissé (net)'
            />
            <StatCard
              icon={<LuCreditCard />}
              value={moneyTotals(space?.summary.refunded)}
              label='Remboursé aux clients'
            />
            <StatCard
              icon={<LuCheckCircle />}
              value={received.filter((item) => item.status === 'paid').length}
              label='Consultations réglées'
            />
          </div>

          <div className='mt-6 mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_auto]'>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder='Client, consultation ou référence'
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
                    title={`${payment.payer} · ${payment.label}`}
                    detail={`${frenchDateTime(payment.paidAt || payment.createdAt)} · ${
                      GATEWAY_LABELS[payment.gateway] ?? payment.gateway
                    } · ${payment.orderReference}${
                      payment.refundedAt
                        ? ` · remboursé le ${frenchDate(payment.refundedAt)}`
                        : ''
                    }`}
                    status={payment.status}
                    amount={money(payment.amount, payment.currency)}
                    actions={actionsFor(payment)}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState icon={<LuWallet />} title='Aucun encaissement'>
                {search || status
                  ? 'Aucun paiement ne correspond à cette recherche.'
                  : 'Les règlements de vos clients apparaîtront ici dès leur première consultation payée.'}
              </EmptyState>
            )}
          </Card>

          <p className='mt-4 text-sm text-muted-foreground'>
            Un client annulé au moins 24 h avant son rendez-vous est remboursé
            par l’équipe Qanoune ; le statut « Remboursé » s’affiche ici dès que
            c’est fait. <Badge tone={refundTone('refunded')}>Remboursé</Badge>
          </p>
        </>
      )}

      {tab === 'subscription' && (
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
              label='Total réglé'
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
      )}
    </>
  )
}

export default BillingSection
