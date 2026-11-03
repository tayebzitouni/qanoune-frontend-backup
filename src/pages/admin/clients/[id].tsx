import { useRouter } from 'next/router'
import React, { useMemo, useState } from 'react'
import {
  LuCalendarCheck,
  LuCalendarClock,
  LuCalendarX,
  LuCircleDollarSign,
  LuHourglass,
} from 'react-icons/lu'

import { AdminAPI, accountName } from '@/api/admin.api'
import { isSubscriptionPayment } from '@/api/refund.api'
import { AccountSpace } from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import {
  AppointmentFilter,
  bucketOf,
  clientKindOf,
  countByBucket,
  daysLeft,
  filterAppointments,
  periodElapsed,
  spentCredits,
} from '@/components/Admin/clientHistory'
import {
  CLIENT_KINDS,
  statusLabel,
  statusTone,
} from '@/components/Admin/labels'
import ManualRefund from '@/components/Admin/ManualRefund'
import useAsync from '@/components/Admin/useAsync'
import {
  BackLink,
  ButtonLink,
  Badge,
  Button,
  Card,
  Hero,
  Notice,
  Pills,
  Progress,
  Skeletons,
  StatCard,
} from '@/components/Lv/ui'
import {
  frenchDate,
  frenchDateTime,
  money,
  moneyTotals,
} from '@/components/Space/format'

const FILTERS: { value: AppointmentFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'upcoming', label: 'À venir' },
  { value: 'done', label: 'Terminés' },
  { value: 'waiting', label: 'En attente' },
  { value: 'cancelled', label: 'Annulés / remboursés' },
]

const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count > 1 ? many : one}`

const Page = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''

  const {
    data: space,
    error,
    reload,
  } = useAsync(
    () => AdminAPI.get<AccountSpace>(`space/account/${id}`),
    [id],
    !!id,
  )

  const documents = useAsync(
    () =>
      AdminAPI.get<{
        list: {
          key: string
          fileName: string
          sourceLabel: string
          context: { label: string }
          href: string
        }[]
      }>('documents', { accountId: id, limit: 30 }),
    [id],
    !!id,
  )

  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState<AppointmentFilter>('all')
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [refunding, setRefunding] = useState<string | null>(null)

  const account = space?.account
  const name = account ? accountName(account) : 'Client'

  const toggleActivation = async (activate: boolean) => {
    const question = activate
      ? 'Réactiver ce compte ?'
      : 'Suspendre ce compte ? La personne ne pourra plus se connecter.'
    if (!window.confirm(question)) return
    setBusy(true)
    setNotice(null)
    try {
      await AdminAPI.put(`accounts/${id}/activation`, { isActivated: activate })
      setNotice({
        tone: 'success',
        text: activate ? 'Compte réactivé.' : 'Compte suspendu.',
      })
      await reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const allowance = space?.allowance
  const subscription = space?.subscription ?? null
  const spent = useMemo(() => (space ? spentCredits(space) : []), [space])
  const spentIds = useMemo(() => new Set(spent.map((item) => item.id)), [spent])
  const counts = useMemo(
    () => countByBucket(space?.appointments ?? []),
    [space],
  )
  const visible = useMemo(
    () => filterAppointments(space?.appointments ?? [], filter),
    [space, filter],
  )
  const kind = space ? CLIENT_KINDS[clientKindOf(space)] : null

  const usedPercent =
    allowance && allowance.total
      ? Math.min(100, Math.round((allowance.used / allowance.total) * 100))
      : 0
  const left = daysLeft(subscription?.expireAt)
  const elapsed = periodElapsed(subscription?.startAt, subscription?.expireAt)

  return (
    <AdminFrame title={name}>
      <BackLink href='/admin/clients'>Clients</BackLink>

      {error && <Notice tone='error'>{error}</Notice>}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      {!space || !account ? (
        <Skeletons count={5} />
      ) : (
        <>
          <Hero
            title={name}
            subtitle={[
              account.email,
              account.country,
              `client depuis le ${frenchDate(account.memberSince)}`,
            ]
              .filter(Boolean)
              .join(' · ')}
            actions={
              <>
                <ButtonLink
                  variant='hero'
                  href={`/admin/documents?person=${id}`}
                >
                  Documents
                </ButtonLink>
                {account.isActivated ? (
                  <Button
                    variant='hero'
                    disabled={busy}
                    onClick={() => toggleActivation(false)}
                  >
                    Suspendre
                  </Button>
                ) : (
                  <Button
                    variant='gold'
                    disabled={busy}
                    onClick={() => toggleActivation(true)}
                  >
                    Réactiver
                  </Button>
                )}
              </>
            }
          />

          <div className='mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5'>
            <StatCard
              icon={<LuCalendarCheck />}
              value={counts.all}
              label='Rendez-vous au total'
            />
            <StatCard
              icon={<LuCalendarClock />}
              value={counts.upcoming}
              label='À venir'
            />
            <StatCard
              icon={<LuHourglass />}
              value={counts.done}
              label='Terminés'
            />
            <StatCard
              icon={<LuCalendarX />}
              value={counts.cancelled}
              label='Annulés / remboursés'
            />
            <StatCard
              icon={<LuCircleDollarSign />}
              value={moneyTotals(space.summary.totalPaid) || '—'}
              label='Total payé à Qanoune'
            />
          </div>

          <div className='grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3'>
            <Card title='Abonnement'>
              {kind && (
                <p className='mb-3'>
                  <Badge tone={kind.tone}>{kind.label}</Badge>
                </p>
              )}
              {subscription ? (
                <>
                  <p className='font-medium text-primary-deep'>
                    {subscription.planDisplayName}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {subscription.startAt
                      ? `Du ${frenchDate(subscription.startAt)} au `
                      : 'Jusqu’au '}
                    {frenchDate(subscription.expireAt)}
                  </p>
                  {left !== null && (
                    <p className='mt-1 text-sm text-muted-foreground'>
                      {left > 0
                        ? `${plural(left, 'jour')} restant${left > 1 ? 's' : ''}`
                        : 'Échéance atteinte'}
                      {subscription.isRecurring ? ' · renouvellement auto' : ''}
                    </p>
                  )}
                  {elapsed !== null && (
                    <Progress
                      className='mt-3'
                      value={elapsed}
                      label='Période écoulée'
                    />
                  )}
                </>
              ) : (
                <p className='text-sm text-muted-foreground'>
                  Aucun abonnement actif.
                </p>
              )}
              {allowance && allowance.total > 0 && (
                <>
                  <p className='mt-4 text-sm'>
                    Consommées : <strong>{allowance.used}</strong> sur{' '}
                    {allowance.total} · restantes :{' '}
                    <strong>{allowance.remaining}</strong>
                  </p>
                  <Progress
                    className='mt-2'
                    value={usedPercent}
                    label='Consultations utilisées'
                  />
                </>
              )}
              {subscription && allowance && !allowance.total && (
                <p className='mt-4 text-sm text-muted-foreground'>
                  Cette formule n’inclut pas de consultations : elles se règlent
                  à l’unité.
                </p>
              )}
              {space.orientationUnlocked && (
                <p className='mt-4'>
                  <Badge tone='info'>E-Orientation débloquée</Badge>
                </p>
              )}
            </Card>

            <Card
              title='Consommation de l’abonnement'
              className='lg:col-span-2'
            >
              {allowance && allowance.total > 0 ? (
                spent.length || allowance.remaining > 0 ? (
                  <ol className='divide-y divide-border'>
                    {spent.map((item, index) => (
                      <li
                        key={item.id}
                        className='grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-sm'
                      >
                        <span className='grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>
                          {index + 1}
                        </span>
                        <span className='min-w-0 truncate'>
                          {item.startAt
                            ? frenchDateTime(item.startAt)
                            : 'Réglée — créneau à choisir'}
                          {item.consultationType
                            ? ` · ${item.consultationType}`
                            : ''}
                        </span>
                        <Badge tone={statusTone(item.status)}>
                          {statusLabel(item.status)}
                        </Badge>
                      </li>
                    ))}
                    {allowance.remaining > 0 && (
                      <li className='py-2.5 text-sm text-muted-foreground'>
                        {plural(allowance.remaining, 'consultation')}{' '}
                        {allowance.remaining > 1 ? 'restantes' : 'restante'}
                        <span
                          className='ml-3 inline-flex flex-wrap gap-1 align-middle'
                          aria-hidden='true'
                        >
                          {Array.from(
                            { length: allowance.remaining },
                            (_, dot) => (
                              <span
                                // eslint-disable-next-line react/no-array-index-key
                                key={dot}
                                className='size-2.5 rounded-full border border-primary/50'
                              />
                            ),
                          )}
                        </span>
                      </li>
                    )}
                  </ol>
                ) : (
                  <p className='text-sm text-muted-foreground'>
                    Aucune consultation consommée pour le moment.
                  </p>
                )
              ) : (
                <p className='text-sm text-muted-foreground'>
                  Pas d’abonnement avec consultations incluses : rien à
                  décompter.
                </p>
              )}
            </Card>
          </div>

          <Card title='Rendez-vous' className='mt-6'>
            <div className='mb-4'>
              <Pills<AppointmentFilter>
                label='Filtrer les rendez-vous'
                value={filter}
                onChange={setFilter}
                options={FILTERS.map((option) => ({
                  ...option,
                  count: counts[option.value],
                }))}
              />
            </div>
            {visible.length ? (
              <ul className='divide-y divide-border'>
                {visible.map((appointment) => {
                  const bucket = bucketOf(appointment)
                  const price =
                    appointment.priceAmount && appointment.priceAmount > 0
                      ? money(
                          appointment.priceAmount,
                          appointment.currency ?? 'EUR',
                        )
                      : spentIds.has(appointment.id)
                        ? 'Crédit d’abonnement'
                        : null
                  return (
                    <li
                      key={appointment.id}
                      className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm'
                    >
                      <span className='min-w-0'>
                        <span className='block truncate font-medium text-primary-deep'>
                          {appointment.startAt
                            ? frenchDateTime(appointment.startAt)
                            : 'Créneau à choisir'}{' '}
                          · {appointment.counterpart}
                        </span>
                        <span className='block truncate text-muted-foreground'>
                          {[
                            appointment.consultationType,
                            appointment.subject,
                            price,
                          ]
                            .filter(Boolean)
                            .join(' · ') || '—'}
                        </span>
                      </span>
                      <Badge
                        tone={
                          bucket === 'upcoming'
                            ? 'info'
                            : statusTone(appointment.status)
                        }
                      >
                        {bucket === 'upcoming'
                          ? 'À venir'
                          : statusLabel(appointment.status)}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                {space.appointments.length
                  ? 'Aucun rendez-vous dans cette catégorie.'
                  : 'Aucun rendez-vous pour le moment.'}
              </p>
            )}
          </Card>

          <Card title='Abonnements et achats' className='mt-6'>
            {space.subscriptions.length ? (
              <ul className='divide-y divide-border'>
                {space.subscriptions.map((item) => (
                  <li
                    key={item.id}
                    className='grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3 text-sm'
                  >
                    <span className='min-w-0'>
                      <span className='block truncate font-medium text-primary-deep'>
                        {item.planDisplayName ?? item.planName ?? 'Offre'}
                      </span>
                      <span className='block truncate text-muted-foreground'>
                        {item.startAt
                          ? `Du ${frenchDate(item.startAt)} au ${frenchDate(item.expireAt)}`
                          : `Créé le ${frenchDate(item.createdAt)}`}
                        {item.canceledAt
                          ? ` · résilié le ${frenchDate(item.canceledAt)}`
                          : ''}
                      </span>
                    </span>
                    <span className='font-medium'>
                      {money(item.amount, item.currency)}
                    </span>
                    <Badge
                      tone={item.usable ? 'success' : statusTone(item.status)}
                    >
                      {item.usable ? 'En cours' : statusLabel(item.status)}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun abonnement ni achat.
              </p>
            )}
          </Card>

          <Card
            title='Documents'
            className='mt-6'
            action={
              <ButtonLink
                size='sm'
                variant='outline'
                href={`/admin/documents?person=${id}`}
              >
                Tout voir
              </ButtonLink>
            }
          >
            {documents.data?.list.length ? (
              <ul className='space-y-1.5'>
                {documents.data.list.map((doc) => (
                  <li
                    key={doc.key}
                    className='flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm'
                  >
                    <span className='min-w-0 truncate'>
                      <span className='font-medium'>{doc.fileName}</span>
                      <span className='text-muted-foreground'>
                        {' '}
                        · {doc.sourceLabel} · {doc.context.label}
                      </span>
                    </span>
                    <a
                      href={`/api/admin-proxy/${doc.href}`}
                      className='shrink-0 text-xs font-medium text-primary hover:underline'
                    >
                      Ouvrir
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun document envoyé par ce client.
              </p>
            )}
          </Card>

          <Card title='Paiements' className='mt-6'>
            {space.payments.length ? (
              <ul className='divide-y divide-border'>
                {space.payments.map((payment) => (
                  <li
                    key={payment.id}
                    className='grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 py-3 text-sm'
                  >
                    <span className='min-w-0 truncate'>
                      {frenchDate(payment.paidAt ?? payment.createdAt)} ·{' '}
                      {payment.orderReference} · {payment.label}
                    </span>
                    <span className='font-medium'>
                      {money(payment.amount, payment.currency)}
                    </span>
                    <Badge tone={statusTone(payment.status)}>
                      {statusLabel(payment.status)}
                    </Badge>
                    {payment.status === 'paid' &&
                    isSubscriptionPayment(payment.planSubscriptionId) ? (
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => setRefunding(payment.id)}
                      >
                        Rembourser
                      </Button>
                    ) : (
                      <span />
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucun paiement pour le moment.
              </p>
            )}
          </Card>
        </>
      )}

      {refunding &&
        space &&
        (() => {
          const target = space.payments.find((row) => row.id === refunding)
          if (!target) return null
          return (
            <ManualRefund
              payment={{
                id: target.id,
                label: target.label,
                amount: target.amount,
                currency: target.currency,
                gateway: target.gateway,
                account: space.account,
              }}
              onClose={() => setRefunding(null)}
              onSaved={async () => {
                setRefunding(null)
                setNotice({
                  tone: 'success',
                  text: 'Remboursement enregistré.',
                })
                await reload()
              }}
            />
          )
        })()}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
