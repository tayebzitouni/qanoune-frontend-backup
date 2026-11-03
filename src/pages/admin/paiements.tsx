import React, { useState } from 'react'
import { LuCreditCard, LuDownload, LuReceipt, LuSearch } from 'react-icons/lu'

import {
  AdminAPI,
  accountName,
  AdminPayment,
  PaymentsLedger,
} from '@/api/admin.api'
import SpaceAPI from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import {
  gatewayName,
  KIND_LABELS,
  statusLabel,
  statusTone,
} from '@/components/Admin/labels'
import PaymentLabel from '@/components/Admin/PaymentLabel'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  FilterBar,
  Hero,
  INPUT,
  Notice,
  Pills,
  Skeletons,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'
import { frenchDate, money } from '@/components/Space/format'

const PAGE_SIZE = 25

const STATUSES: [string, string][] = [
  ['paid', 'Payés'],
  ['pending', 'En attente'],
  ['failed', 'Échoués'],
  ['refunded', 'Remboursés'],
]

const GATEWAY_OPTIONS: [string, string][] = [
  ['satim', 'SATIM (dinars)'],
  ['mollie', 'Mollie (euros)'],
  ['stripe', 'Stripe (ancien)'],
]

// French Excel needs the byte-order mark to read the accents.
const BOM = String.fromCharCode(0xfeff)

const csvCell = (value: unknown): string =>
  `"${String(value ?? '').replace(/"/g, '""')}"`

/** A CSV French Excel opens cleanly: semicolons and a BOM. */
const toCsv = (rows: AdminPayment[]): string => {
  const header = [
    'Date',
    'Payeur',
    'Libellé',
    'Type',
    'Passerelle',
    'Statut',
    'Montant',
    'Devise',
    'Référence',
  ]
  const lines = rows.map((payment) =>
    [
      payment.paidAt || payment.createdAt,
      accountName(payment.account, ''),
      payment.label,
      KIND_LABELS[payment.kind] ?? payment.kind,
      gatewayName(payment.gateway),
      payment.status,
      String(payment.amount).replace('.', ','),
      payment.currency,
      payment.orderReference,
    ]
      .map(csvCell)
      .join(';'),
  )
  return `${BOM}${[header.map(csvCell).join(';'), ...lines].join('\r\n')}`
}

const Page = () => {
  const [status, setStatus] = useState('')
  const [gateway, setGateway] = useState('')
  const [market, setMarket] = useState('')
  const [service, setService] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  const filters = {
    status: status || undefined,
    gateway: gateway || undefined,
    currency: market || undefined,
    service: service || undefined,
    search: search.trim(),
  }

  const { data, loading, error } = useAsync(
    () =>
      AdminAPI.get<PaymentsLedger>('space/payments', {
        limit: PAGE_SIZE,
        page,
        ...filters,
      }),
    [status, gateway, market, service, search, page],
  )

  const exportCsv = async () => {
    setExporting(true)
    setExportError('')
    try {
      const rows: AdminPayment[] = []
      for (let current = 0; current < 100; current += 1) {
        // eslint-disable-next-line no-await-in-loop
        const batch = await AdminAPI.get<PaymentsLedger>('space/payments', {
          limit: 100,
          page: current,
          ...filters,
        })
        rows.push(...batch.list)
        if (rows.length >= batch.count || !batch.list.length) break
      }
      const url = URL.createObjectURL(
        new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }),
      )
      const link = document.createElement('a')
      link.href = url
      link.download = `paiements-qanoune-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 10000)
    } catch (e) {
      setExportError((e as Error).message)
    } finally {
      setExporting(false)
    }
  }

  const rows = data?.list ?? []
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)
  const paid = data?.totals?.paid ?? {}

  return (
    <AdminFrame title='Paiements'>
      <Hero
        title='Paiements'
        subtitle='Mollie pour l’euro, SATIM pour le dinar. Le règlement d’un paiement ne se décide que par sa passerelle : ce registre est en lecture seule. Cliquez sur un abonnement pour son détail, sur un remboursement pour sa demande.'
        actions={
          <Button variant='gold' disabled={exporting} onClick={exportCsv}>
            <LuDownload /> {exporting ? 'Export…' : 'Exporter en CSV'}
          </Button>
        }
      />

      {(error || exportError) && (
        <Notice tone='error'>{error || exportError}</Notice>
      )}

      <div className='mb-4'>
        <Pills
          label='Marché'
          value={market}
          onChange={(next) => {
            setMarket(next)
            setPage(0)
          }}
          options={[
            { value: '', label: 'Tous les paiements' },
            { value: 'DZD', label: 'Algérie · dinars (SATIM)' },
            { value: 'EUR', label: 'International · euros (Mollie)' },
          ]}
        />
      </div>

      <div className={`mb-6 grid gap-4 ${market ? '' : 'sm:grid-cols-2'}`}>
        {market !== 'DZD' && (
          <section className='rounded-2xl border border-border bg-card p-5 shadow-card'>
            <p className='text-sm text-muted-foreground'>
              Total encaissé en euros
            </p>
            <p className='mt-1 text-2xl font-semibold text-primary-deep'>
              {money(paid.EUR ?? 0, 'EUR')}
            </p>
            <p className='mt-1 text-xs text-muted-foreground'>
              Hors d’Algérie · Mollie
            </p>
          </section>
        )}
        {market !== 'EUR' && (
          <section className='rounded-2xl border border-border bg-card p-5 shadow-card'>
            <p className='text-sm text-muted-foreground'>
              Total encaissé en dinars
            </p>
            <p className='mt-1 text-2xl font-semibold text-primary-deep'>
              {money(paid.DZD ?? 0, 'DZD')}
            </p>
            <p className='mt-1 text-xs text-muted-foreground'>
              Algérie · SATIM
            </p>
          </section>
        )}
      </div>

      <FilterBar className='sm:grid-cols-2 xl:grid-cols-4'>
        <label className='relative'>
          <span className='sr-only'>Rechercher</span>
          <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            className={`${INPUT} pl-9`}
            placeholder='Référence ou payeur'
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
          />
        </label>
        <label>
          <span className='sr-only'>Service</span>
          <select
            className={INPUT}
            value={service}
            onChange={(event) => {
              setService(event.target.value)
              setPage(0)
            }}
          >
            <option value=''>Tous les services</option>
            {(data?.services ?? []).map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className='sr-only'>Statut</span>
          <select
            className={INPUT}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(0)
            }}
          >
            <option value=''>Tous les statuts</option>
            {STATUSES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className='sr-only'>Passerelle</span>
          <select
            className={INPUT}
            value={gateway}
            onChange={(event) => {
              setGateway(event.target.value)
              setPage(0)
            }}
          >
            <option value=''>Toutes les passerelles</option>
            {GATEWAY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>

      {loading && !data ? (
        <Skeletons count={6} />
      ) : rows.length ? (
        <>
          <TableWrap>
            <THead
              columns={[
                'Référence',
                'Date',
                'Client',
                'Libellé',
                'Passerelle',
                'Montant',
                'Statut',
                'Reçu',
              ]}
            />
            <TBody>
              {rows.map((payment) => (
                <tr key={payment.id} className='hover:bg-muted/40'>
                  <Td className='font-mono text-xs'>
                    {payment.orderReference}
                  </Td>
                  <Td className='whitespace-nowrap'>
                    {frenchDate(payment.paidAt ?? payment.createdAt)}
                  </Td>
                  <Td>{accountName(payment.account, '—')}</Td>
                  <Td>
                    <PaymentLabel payment={payment} />
                  </Td>
                  <Td>{gatewayName(payment.gateway)}</Td>
                  <Td className='whitespace-nowrap font-medium'>
                    {money(payment.amount, payment.currency)}
                  </Td>
                  <Td>
                    <Badge tone={statusTone(payment.status)}>
                      {statusLabel(payment.status)}
                    </Badge>
                  </Td>
                  <Td>
                    {['paid', 'refunded'].includes(payment.status) ? (
                      <ButtonLink
                        size='sm'
                        variant='outline'
                        external
                        href={SpaceAPI.invoiceUrl(payment.id)}
                      >
                        <LuReceipt /> Voir
                      </ButtonLink>
                    ) : (
                      '—'
                    )}
                  </Td>
                </tr>
              ))}
            </TBody>
          </TableWrap>

          {pages > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
              <span>
                Page {page + 1} sur {pages} · {data?.count} paiements
              </span>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Précédent
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={<LuCreditCard />} title='Aucun paiement'>
          Les règlements des consultations et des abonnements apparaîtront ici.
        </EmptyState>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
