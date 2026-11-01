import Link from 'next/link'
import React, { useState } from 'react'
import {
  LuCalendarDays,
  LuCreditCard,
  LuFileCheck,
  LuRotateCcw,
  LuScale,
  LuUsers,
  LuWallet,
} from 'react-icons/lu'

import {
  AdminAccount,
  AdminAPI,
  accountName,
  Listing,
  PaymentsLedger,
  PlatformSummary,
} from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import {
  gatewayName,
  statusLabel,
  statusTone,
  upperFirst,
} from '@/components/Admin/labels'
import useAsync from '@/components/Admin/useAsync'
import {
  Avatar,
  Badge,
  Card,
  CardLink,
  EmptyState,
  Hero,
  Notice,
  Skeletons,
  StatCard,
} from '@/components/Lv/ui'
import { frenchDate, lastMonths, money } from '@/components/Space/format'

type Overview = {
  professionals: number
  clients: number
  pending: Listing<AdminAccount>
  summary: PlatformSummary | null
  payments: PaymentsLedger | null
}

const optional = <T,>(request: Promise<T>): Promise<T | null> =>
  request.catch(() => null)

const load = async (): Promise<Overview> => {
  const accounts = (params: Record<string, string | number | boolean>) =>
    AdminAPI.get<Listing<AdminAccount>>('accounts', { page: 0, ...params })

  const [professionals, clients, pending, summary, payments] =
    await Promise.all([
      accounts({ type: 'PRO', isConfirmed: true, limit: 1 }),
      accounts({ type: 'CLIENT', limit: 1 }),
      accounts({ type: 'PRO', isConfirmed: false, limit: 5 }),
      // The money side is best-effort: people without revenue is still a
      // useful overview, so a failure there must not blank the page.
      optional(AdminAPI.get<PlatformSummary>('space/summary')),
      optional(
        AdminAPI.get<PaymentsLedger>('space/payments', { limit: 5, page: 0 }),
      ),
    ])

  return {
    professionals: professionals.count || 0,
    clients: clients.count || 0,
    pending,
    summary,
    payments,
  }
}

const monthKeyNow = (): string => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const Page = () => {
  const { data, loading, error } = useAsync(load, [])
  const [picked, setPicked] = useState<'EUR' | 'DZD' | null>(null)

  const summary = data?.summary
  // The chart opens on the market that has revenue, unless one was picked.
  const hasRevenue = (code: 'EUR' | 'DZD'): boolean =>
    Object.values(summary?.revenueByMonth?.[code] ?? {}).some(Boolean)
  const currency: 'EUR' | 'DZD' =
    picked ?? (!hasRevenue('EUR') && hasRevenue('DZD') ? 'DZD' : 'EUR')
  const months = lastMonths(6)
  const byMonth = summary?.revenueByMonth?.[currency] ?? {}
  const values = months.map((month) => byMonth[month.key] ?? 0)
  const peak = Math.max(...values, 1)

  const thisMonth = monthKeyNow()
  const monthEur = summary?.revenueByMonth?.EUR?.[thisMonth] ?? 0
  const monthDzd = summary?.revenueByMonth?.DZD?.[thisMonth] ?? 0

  const offers = summary?.subscriptionsByPlan ?? []
  const offerTotal = offers.reduce((sum, offer) => sum + offer.count, 0) || 1

  const upcoming = summary?.appointments?.confirmed ?? 0
  const pendingCount = data?.pending.count ?? 0

  return (
    <AdminFrame title='Vue d’ensemble'>
      <Hero
        title='Bonjour l’équipe'
        subtitle={`Activité au ${frenchDate(new Date().toISOString())}. Toutes les données viennent de la plateforme en direct.`}
      />

      {error && <Notice tone='error'>{error}</Notice>}

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <StatCard
          icon={<LuWallet />}
          value={loading ? '—' : money(monthDzd, 'DZD')}
          label='Revenu du mois · Algérie (SATIM)'
          hint='Dinars, jamais additionnés aux euros'
        />
        <StatCard
          icon={<LuWallet />}
          value={loading ? '—' : money(monthEur, 'EUR')}
          label='Revenu du mois · International (Mollie)'
          hint='Euros, hors d’Algérie'
        />
        <StatCard
          icon={<LuScale />}
          value={loading ? '—' : data?.professionals}
          label='Cabinets actifs'
        />
        <StatCard
          icon={<LuUsers />}
          value={loading ? '—' : data?.clients}
          label='Clients'
        />
        <StatCard
          icon={<LuCreditCard />}
          value={
            loading ? '—' : offers.reduce((sum, offer) => sum + offer.count, 0)
          }
          label='Abonnements actifs'
        />
        <StatCard
          icon={<LuCalendarDays />}
          value={loading ? '—' : upcoming}
          label='Rendez-vous confirmés'
        />
        <StatCard
          icon={<LuFileCheck />}
          value={loading ? '—' : pendingCount}
          label='Dossiers à valider'
          hint={
            data?.summary?.documentsToReview
              ? `+ ${data.summary.documentsToReview} document(s) à vérifier`
              : undefined
          }
        />
        <StatCard
          icon={<LuRotateCcw />}
          value={loading ? '—' : data?.summary?.refunds?.open ?? 0}
          label='Remboursements à traiter'
          hint={
            Object.entries(data?.summary?.refunds?.refunded ?? {})
              .map(([code, amount]) => `${money(amount, code)} remboursés`)
              .join(' · ') || undefined
          }
        />
      </div>

      <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[2fr_1fr]'>
        <Card
          title={`Revenus sur 6 mois · ${
            currency === 'DZD'
              ? 'Algérie (DZD · SATIM)'
              : 'International (EUR · Mollie)'
          }`}
          action={
            <div
              role='tablist'
              className='grid grid-cols-2 gap-1 rounded-full bg-muted p-1 text-xs font-medium'
            >
              {(['EUR', 'DZD'] as const).map((code) => (
                <button
                  key={code}
                  type='button'
                  role='tab'
                  aria-selected={currency === code}
                  onClick={() => setPicked(code)}
                  className={
                    currency === code
                      ? 'rounded-full bg-card px-3 py-1 text-primary-deep shadow-sm'
                      : 'rounded-full px-3 py-1 text-muted-foreground'
                  }
                >
                  {code}
                </button>
              ))}
            </div>
          }
        >
          {loading ? (
            <Skeletons count={4} />
          ) : (
            <div
              className='flex h-56 items-end gap-3'
              role='img'
              aria-label='Graphique des revenus'
            >
              {months.map((month, index) => (
                <div
                  key={month.key}
                  className='flex h-full flex-1 flex-col items-center justify-end gap-2'
                >
                  <span className='text-[0.65rem] font-medium text-muted-foreground'>
                    {values[index]
                      ? values[index] >= 1000
                        ? `${(values[index] / 1000).toLocaleString('fr-FR', {
                            maximumFractionDigits: 2,
                          })} k`
                        : values[index].toLocaleString('fr-FR')
                      : '0'}
                  </span>
                  <div
                    className='w-full max-w-12 rounded-t-lg bg-primary'
                    style={{
                      height: `${Math.max((values[index] / peak) * 75, 2)}%`,
                    }}
                  >
                    <div className='h-1.5 rounded-t-lg bg-gold' />
                  </div>
                  <span className='text-xs text-primary-deep'>
                    {upperFirst(month.label)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title='Abonnements actifs par offre'>
          {loading ? (
            <Skeletons count={3} />
          ) : offers.length ? (
            <ul className='space-y-4'>
              {offers.map((offer) => (
                <li key={offer.planName}>
                  <div className='flex justify-between text-sm'>
                    <span className='text-primary-deep'>{offer.name}</span>
                    <span className='font-medium'>{offer.count}</span>
                  </div>
                  {offer.byCurrency && (
                    <p className='mt-0.5 text-xs text-muted-foreground'>
                      Algérie (DZD) : {offer.byCurrency.DZD ?? 0} ·
                      International (EUR) : {offer.byCurrency.EUR ?? 0}
                    </p>
                  )}
                  <div className='mt-1.5 h-2 rounded-full bg-muted'>
                    <div
                      className='h-2 rounded-full bg-primary'
                      style={{ width: `${(offer.count / offerTotal) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-sm text-muted-foreground'>
              Aucun abonnement actif pour le moment.
            </p>
          )}
        </Card>
      </div>

      <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2'>
        <Card
          title='Derniers paiements'
          action={<CardLink href='/admin/paiements'>Tout voir</CardLink>}
        >
          {loading ? (
            <Skeletons count={4} />
          ) : data?.payments?.list.length ? (
            <ul className='divide-y divide-border'>
              {data.payments.list.map((payment) => (
                <li
                  key={payment.id}
                  className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3'
                >
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium text-primary-deep'>
                      {accountName(payment.account, 'Client')} · {payment.label}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {payment.orderReference} · {gatewayName(payment.gateway)}{' '}
                      · {frenchDate(payment.paidAt ?? payment.createdAt)}
                    </p>
                  </div>
                  <div className='text-right'>
                    <p className='text-sm font-semibold'>
                      {money(payment.amount, payment.currency)}
                    </p>
                    <Badge tone={statusTone(payment.status)}>
                      {statusLabel(payment.status)}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title='Aucun paiement pour le moment'>
              Les paiements des consultations et des abonnements apparaîtront
              ici.
            </EmptyState>
          )}
        </Card>

        <Card
          title='Dossiers en attente'
          action={<CardLink href='/admin/cabinets'>Cabinets</CardLink>}
        >
          {loading ? (
            <Skeletons count={3} />
          ) : data?.pending.list.length ? (
            <ul className='divide-y divide-border'>
              {data.pending.list.map((account) => {
                const name = accountName(account)
                const city = account.addresses?.[0]?.city
                return (
                  <li key={account.id}>
                    <Link href={`/admin/cabinets/${account.id}`}>
                      <a className='flex items-center gap-3 py-3 hover:bg-muted/50'>
                        <Avatar name={name} />
                        <div className='min-w-0 flex-1'>
                          <p className='truncate text-sm font-medium text-primary-deep'>
                            {name}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {[account.profession, city]
                              .filter(Boolean)
                              .join(' · ') || 'Professionnel'}
                          </p>
                        </div>
                        <Badge tone='warn'>À valider</Badge>
                      </a>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState title='Aucun dossier en attente'>
              Les nouvelles inscriptions de cabinets arrivent ici pour
              validation avant d’apparaître dans l’annuaire.
            </EmptyState>
          )}
        </Card>
      </div>
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
