import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuCalendar,
  LuCalendarCheck,
  LuCreditCard,
  LuLayoutDashboard,
  LuRefreshCw,
  LuSparkles,
  LuUser,
  LuVideo,
  LuWallet,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import BookingAPI, { BookingError } from '@/api/booking.api'
import { Product } from '@/api/models/product'
import SpaceAPI, { AccountSpace, SpaceAppointment } from '@/api/space.api'
import { statusTone } from '@/components/Admin/labels'
import SpaceFrame from '@/components/Lv/SpaceFrame'
import { NavGroup } from '@/components/Lv/SpaceShell'
import {
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardLink,
  EmptyState,
  Hero,
  Notice,
  Progress,
  Skeletons,
  StatCard,
  cx,
} from '@/components/Lv/ui'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import {
  GATEWAY_LABELS,
  frenchDate,
  frenchDateTime,
  money,
  moneyTotals,
  statusLabel,
} from '@/components/Space/format'

type Props = { plans: Product[]; orientation: Product | null }

type Section = 'overview' | 'appointments' | 'payments' | 'plans' | 'profile'

const SECTIONS: {
  key: Section
  label: string
  icon: NavGroup['items'][0]['icon']
}[] = [
  { key: 'overview', label: 'Aperçu', icon: LuLayoutDashboard },
  { key: 'appointments', label: 'Rendez-vous', icon: LuCalendarCheck },
  { key: 'payments', label: 'Paiements', icon: LuCreditCard },
  { key: 'plans', label: 'Mon offre', icon: LuSparkles },
  { key: 'profile', label: 'Mon profil', icon: LuUser },
]

const hrefFor = (section: Section): string =>
  section === 'overview' ? '/mon-espace' : `/mon-espace?section=${section}`

const ACTIVE_BOOKING = ['confirmed', 'pending_payment']

const timeOf = (iso: string): string =>
  new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

const DateTile = ({ iso }: { iso: string }) => (
  <time
    dateTime={iso}
    className='grid size-14 shrink-0 place-items-center rounded-xl bg-primary-soft text-center leading-tight text-primary-deep'
  >
    <span className='text-lg font-semibold'>
      {new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit' })}
    </span>
    <span className='text-[0.7rem] uppercase'>
      {new Date(iso).toLocaleDateString('fr-FR', { month: 'short' })}
    </span>
  </time>
)

const LedgerRow = ({
  title,
  detail,
  status,
  amount,
}: {
  title: string
  detail: string
  status: string
  amount: string
}) => (
  <li className='flex flex-wrap items-center gap-x-4 gap-y-2 py-3'>
    <div className='min-w-0 flex-1'>
      <p className='truncate text-sm font-medium text-primary-deep'>{title}</p>
      <p className='truncate text-xs text-muted-foreground'>{detail}</p>
    </div>
    <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
    <span className='w-28 text-right text-sm font-semibold text-primary-deep'>
      {amount}
    </span>
  </li>
)

/**
 * Mon espace — the client's own account.
 *
 * Everything comes from one back-end reading (`/space/mine`), the same the
 * admin dashboard has of this person: the subscription and its credits, every
 * booking, every payment. The credit count is computed server-side by the rule
 * booking itself spends, so the page never shows a figure booking would then
 * contradict.
 */
const Page = ({ plans, orientation }: Props) => {
  const router = useRouter()
  const { session, loading, signOut } = useSession()
  const [space, setSpace] = useState<AccountSpace | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [changing, setChanging] = useState('')
  const [cancelling, setCancelling] = useState('')

  const requested =
    typeof router.query.section === 'string' ? router.query.section : ''
  const section: Section =
    SECTIONS.find((item) => item.key === requested)?.key ?? 'overview'

  const accountType = session?.accountType?.toUpperCase() ?? ''

  useEffect(() => {
    if (loading) return
    if (!session) router.replace(signInHref('/mon-espace'))
    else if (accountType === 'PRO') router.replace('/espace-pro')
    else if (accountType === 'ADMIN') window.location.assign('/admin')
  }, [loading, router, session, accountType])

  const load = useCallback(async () => {
    try {
      setError('')
      setSpace(await SpaceAPI.mine())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chargement impossible')
    }
  }, [])

  useEffect(() => {
    if (session && accountType === 'CLIENT') load()
  }, [session, accountType, load])

  // Soonest first: the next one is the first.
  const upcomingList = useMemo(
    () =>
      (space?.appointments ?? [])
        .filter(
          (item) =>
            item.side === 'client' &&
            ACTIVE_BOOKING.includes(item.status) &&
            new Date(item.endAt).getTime() > Date.now(),
        )
        .sort(
          (left, right) =>
            new Date(left.startAt).getTime() -
            new Date(right.startAt).getTime(),
        ),
    [space],
  )
  const next = upcomingList[0]

  const notifications = useMemo(() => {
    if (!space) return []
    const items: string[] = []
    if (!space.subscription) {
      items.push(
        'Aucun abonnement actif. Choisissez un plan pour activer vos avantages.',
      )
    } else if (space.subscription.expireAt) {
      items.push(
        `Votre abonnement est actif jusqu’au ${frenchDate(space.subscription.expireAt)}.`,
      )
    }
    if (space.allowance.total) {
      items.push(
        `${space.allowance.remaining} consultation${space.allowance.remaining > 1 ? 's' : ''} incluse${space.allowance.remaining > 1 ? 's' : ''} restante${space.allowance.remaining > 1 ? 's' : ''} sur ${space.allowance.total}.`,
      )
    }
    if (upcomingList.length) {
      items.push(
        `${upcomingList.length} rendez-vous à venir. Prochain : ${frenchDateTime(upcomingList[0].startAt)}.`,
      )
    }
    items.push(
      space.orientationUnlocked
        ? 'E-Orientation est débloquée : vos profils recommandés sont accessibles.'
        : 'E-Orientation est verrouillée tant que la mise en relation n’est pas réglée.',
    )
    return items
  }, [space, upcomingList])

  const changePlan = async (planId: string) => {
    setChanging(planId)
    setError('')
    try {
      window.location.assign(await AccountAPI.changePlan(planId))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Paiement indisponible')
      setChanging('')
    }
  }

  const cancelBooking = async (appointment: SpaceAppointment) => {
    if (
      !window.confirm(
        `Annuler le rendez-vous du ${frenchDateTime(appointment.startAt)} ?`,
      )
    ) {
      return
    }
    setCancelling(appointment.id)
    setError('')
    setNotice('')
    try {
      const result = await BookingAPI.cancel(appointment.id)
      setNotice(
        result.refundDue
          ? 'Rendez-vous annulé. Un remboursement va être traité par l’équipe Qanoune.'
          : 'Rendez-vous annulé.',
      )
      await load()
    } catch (cause) {
      setError(
        cause instanceof BookingError || cause instanceof Error
          ? cause.message
          : 'L’annulation n’a pas abouti',
      )
    }
    setCancelling('')
  }

  const account = space?.account
  const consumption = space?.allowance.total
    ? Math.min(
        100,
        Math.round((space.allowance.used / space.allowance.total) * 100),
      )
    : 0
  const activePlanName = space?.subscription?.planName
  const name =
    `${account?.firstName || session?.firstName || ''} ${account?.lastName || session?.lastName || ''}`.trim()

  const groups: NavGroup[] = [
    {
      title: 'Mon espace',
      items: SECTIONS.map((item) => ({
        href: hrefFor(item.key),
        label: item.label,
        icon: item.icon,
        active: item.key === section,
        count:
          item.key === 'appointments' && upcomingList.length
            ? upcomingList.length
            : undefined,
      })),
    },
  ]

  const heroActions = (
    <ButtonLink href='/reservation?offer=subscription' variant='gold'>
      Réserver une consultation <LuArrowRight />
    </ButtonLink>
  )

  const appointmentCard = (
    appointment: SpaceAppointment,
    withCancel?: boolean,
  ) => {
    const cancellable =
      withCancel &&
      appointment.side === 'client' &&
      ACTIVE_BOOKING.includes(appointment.status) &&
      new Date(appointment.endAt).getTime() > Date.now()
    return (
      <article
        key={appointment.id}
        className='flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'
      >
        <DateTile iso={appointment.startAt} />
        <div className='min-w-0 flex-1'>
          <h3 className='text-sm font-semibold text-primary-deep'>
            {appointment.consultationType || 'Consultation Qanoune'}
          </h3>
          <p className='text-sm text-muted-foreground'>
            {timeOf(appointment.startAt)} ·{' '}
            {appointment.side === 'client'
              ? `avec ${appointment.counterpart}`
              : `client : ${appointment.counterpart}`}
            {appointment.subject ? ` · ${appointment.subject}` : ''}
          </p>
          <p className='text-xs font-medium text-primary'>
            {appointment.priceAmount
              ? money(appointment.priceAmount, appointment.currency)
              : 'Incluse dans votre abonnement'}
          </p>
        </div>
        <div className='flex flex-col items-end gap-2'>
          <Badge tone={statusTone(appointment.status)}>
            {statusLabel(appointment.status)}
          </Badge>
          <div className='flex flex-wrap gap-2'>
            {appointment.meetLink && appointment.status === 'confirmed' && (
              <ButtonLink
                size='sm'
                variant='outline'
                href={appointment.meetLink}
                external
              >
                <LuVideo /> Rejoindre
              </ButtonLink>
            )}
            {cancellable && (
              <Button
                size='sm'
                variant='danger'
                disabled={cancelling === appointment.id}
                onClick={() => cancelBooking(appointment)}
              >
                {cancelling === appointment.id ? 'Annulation…' : 'Annuler'}
              </Button>
            )}
          </div>
        </div>
      </article>
    )
  }

  const hero = {
    overview: {
      title: `Bonjour ${account?.firstName || session?.firstName || ''}`,
      subtitle: account
        ? `Membre depuis le ${frenchDate(account.memberSince)}. Retrouvez ici votre abonnement, vos rendez-vous et vos paiements.`
        : 'Suivez votre abonnement et vos consultations sans perdre le fil.',
    },
    appointments: {
      title: 'Mes rendez-vous',
      subtitle: 'Vos consultations passées et à venir.',
    },
    payments: {
      title: 'Paiements',
      subtitle: 'Chaque règlement et chaque période d’abonnement.',
    },
    plans: {
      title: 'Mon offre',
      subtitle: 'Changez ou renouvelez votre plan en toute sécurité.',
    },
    profile: {
      title: 'Mon profil',
      subtitle: 'Les informations rattachées à votre compte.',
    },
  }[section]

  return (
    <SpaceFrame
      title='Mon espace'
      spaceLabel='Espace client'
      groups={groups}
      user={{ name: name || 'Mon compte', role: 'Client' }}
      waiting={loading || !session || accountType !== 'CLIENT'}
      onLogout={async () => {
        await signOut()
        router.replace('/')
      }}
    >
      <Hero title={hero.title} subtitle={hero.subtitle} actions={heroActions} />

      {error && <Notice tone='error'>{error}</Notice>}
      {notice && <Notice tone='success'>{notice}</Notice>}
      {!space && !error && <Skeletons count={4} />}

      {space && account && section === 'overview' && (
        <>
          <div className='grid gap-4 md:grid-cols-3'>
            <Card title='Crédit consultations'>
              <p className='text-3xl font-semibold text-primary-deep'>
                {space.allowance.remaining}
                <span className='ml-1 text-base font-normal text-muted-foreground'>
                  sur {space.allowance.total}
                </span>
              </p>
              <Progress
                className='mt-3'
                value={consumption}
                label='Consultations utilisées'
              />
              <p className='mt-2 text-sm text-muted-foreground'>
                {space.allowance.total
                  ? `${space.allowance.used} utilisée${space.allowance.used > 1 ? 's' : ''} sur votre période actuelle`
                  : space.subscription
                    ? 'Votre formule n’inclut pas de consultations.'
                    : 'Activez un abonnement pour en bénéficier.'}
              </p>
            </Card>

            <Card title='Abonnement'>
              <p className='text-lg font-semibold text-primary-deep'>
                {space.subscription?.planDisplayName || 'Aucun abonnement'}
              </p>
              <p className='mt-1 text-sm text-muted-foreground'>
                {space.subscription?.expireAt
                  ? `Du ${frenchDate(space.subscription.startAt)} au ${frenchDate(space.subscription.expireAt)}`
                  : 'Choisissez une offre pour activer vos avantages.'}
              </p>
              <div className='mt-3 flex items-center justify-between'>
                {space.subscription ? (
                  <Badge tone='success'>Actif</Badge>
                ) : (
                  <Badge tone='warn'>Aucun plan</Badge>
                )}
                <CardLink href={hrefFor('plans')}>Gérer mon offre</CardLink>
              </div>
            </Card>

            <Card title='Prochain rendez-vous'>
              {next ? (
                <>
                  <div className='flex items-center gap-3'>
                    <DateTile iso={next.startAt} />
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-semibold text-primary-deep'>
                        {next.consultationType || 'Consultation'}
                      </p>
                      <p className='truncate text-sm text-muted-foreground'>
                        {timeOf(next.startAt)} · avec {next.counterpart}
                      </p>
                    </div>
                  </div>
                  {next.meetLink && next.status === 'confirmed' && (
                    <ButtonLink
                      className='mt-3 w-full'
                      href={next.meetLink}
                      external
                    >
                      <LuVideo /> Rejoindre la visio
                    </ButtonLink>
                  )}
                </>
              ) : (
                <>
                  <p className='text-sm text-muted-foreground'>
                    Rien de prévu. Réservez un créneau avec un conseiller
                    Qanoune.
                  </p>
                  <ButtonLink
                    className='mt-3 w-full'
                    variant='outline'
                    href='/reservation?offer=subscription'
                  >
                    Réserver <LuArrowRight />
                  </ButtonLink>
                </>
              )}
            </Card>
          </div>

          <div className='mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
            <Card
              title='Mon activité'
              action={
                <CardLink href={hrefFor('appointments')}>
                  Tous mes rendez-vous
                </CardLink>
              }
            >
              <p className='mb-4 text-sm text-muted-foreground'>
                {space.summary.completed} consultation
                {space.summary.completed > 1 ? 's' : ''} terminée
                {space.summary.completed > 1 ? 's' : ''} · total réglé{' '}
                {moneyTotals(space.summary.totalPaid)}
              </p>
              {upcomingList.length ? (
                <div className='space-y-3'>
                  {upcomingList
                    .slice(0, 3)
                    .map((appointment) => appointmentCard(appointment, true))}
                </div>
              ) : (
                <EmptyState
                  icon={<LuCalendar />}
                  title='Aucun rendez-vous à venir'
                >
                  Vos réservations apparaîtront ici.
                </EmptyState>
              )}
            </Card>

            <div className='space-y-6'>
              <Card title='E-Orientation'>
                <p className='text-sm text-muted-foreground'>
                  {space.orientationUnlocked
                    ? 'Accès débloqué : vos recommandations de professionnels sont disponibles.'
                    : orientation
                      ? `Débloquez la mise en relation avec un professionnel pour ${orientation.price} €${orientation.priceDzd ? ` / ${orientation.priceDzd} DZD` : ''}.`
                      : 'Débloquez la mise en relation avec un professionnel.'}
                </p>
                <ButtonLink
                  className='mt-3 w-full'
                  variant='gold'
                  href='/annuaire#e-orientation'
                >
                  {space.orientationUnlocked ? 'Ouvrir' : 'Découvrir'}{' '}
                  <LuArrowRight />
                </ButtonLink>
              </Card>

              <Card title='Notifications'>
                <ul className='space-y-2'>
                  {notifications.map((notification) => (
                    <li
                      key={notification}
                      className='rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary-deep'
                    >
                      {notification}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </>
      )}

      {space &&
        account &&
        section === 'appointments' &&
        (space.appointments.length ? (
          <div className='space-y-3'>
            {space.appointments.map((appointment) =>
              appointmentCard(appointment, true),
            )}
          </div>
        ) : (
          <EmptyState icon={<LuCalendar />} title='Aucun rendez-vous'>
            Vos réservations apparaîtront ici.
          </EmptyState>
        ))}

      {space && account && section === 'payments' && (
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

          <div className='mt-6 space-y-6'>
            <Card title='Paiements'>
              {space.payments.length ? (
                <ul className='divide-y divide-border'>
                  {space.payments.map((payment) => (
                    <LedgerRow
                      key={payment.id}
                      title={payment.label}
                      detail={`${frenchDateTime(payment.paidAt || payment.createdAt)} · ${
                        GATEWAY_LABELS[payment.gateway] ?? payment.gateway
                      } · réf. ${payment.orderReference}`}
                      status={payment.status}
                      amount={money(payment.amount, payment.currency)}
                    />
                  ))}
                </ul>
              ) : (
                <EmptyState icon={<LuCreditCard />} title='Aucun paiement'>
                  Aucun paiement pour le moment.
                </EmptyState>
              )}
            </Card>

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
          </div>
        </>
      )}

      {space && account && section === 'plans' && (
        <>
          <p className='mb-4 text-sm text-muted-foreground'>
            Le paiement se fait sur la page sécurisée de notre prestataire.
          </p>
          <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {plans.map((plan) => {
              const current = activePlanName === plan.slug
              return (
                <article
                  key={plan.id}
                  className={cx(
                    'flex flex-col rounded-2xl border bg-card p-5 shadow-card',
                    current
                      ? 'border-gold ring-1 ring-gold/50'
                      : 'border-border',
                  )}
                >
                  <div className='flex items-start justify-between gap-2'>
                    <h3 className='text-base font-semibold text-primary-deep'>
                      {plan.displayName}
                    </h3>
                    {current && <Badge tone='warn'>Votre plan</Badge>}
                  </div>
                  <p className='mt-2 flex-1 text-sm text-muted-foreground'>
                    {plan.description || plan.subtitle}
                  </p>
                  <p className='mt-4 text-2xl font-semibold text-primary-deep'>
                    {plan.price} €
                  </p>
                  <Button
                    className='mt-4 w-full'
                    onClick={() => changePlan(plan.id)}
                    disabled={Boolean(changing)}
                  >
                    <LuRefreshCw />{' '}
                    {changing === plan.id
                      ? 'Redirection…'
                      : current
                        ? 'Renouveler'
                        : 'Choisir ce plan'}
                  </Button>
                </article>
              )
            })}
          </div>
        </>
      )}

      {space && account && section === 'profile' && (
        <Card>
          <div className='flex items-center gap-4'>
            <Avatar size='lg' name={name || '?'} />
            <div>
              <p className='text-lg font-semibold text-primary-deep'>{name}</p>
              <Badge tone={account.isActivated ? 'success' : 'danger'}>
                {account.isActivated ? 'Compte actif' : 'Compte désactivé'}
              </Badge>
            </div>
          </div>
          <dl className='mt-6 grid gap-4 sm:grid-cols-2'>
            {[
              ['E-mail', account.email || 'Non renseigné'],
              ['Téléphone', account.phone || 'Non renseigné'],
              [
                'Localisation',
                [account.city, account.country].filter(Boolean).join(', ') ||
                  'Non renseignée',
              ],
              ['Membre depuis', frenchDate(account.memberSince)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                  {label}
                </dt>
                <dd className='mt-1 text-sm'>{value}</dd>
              </div>
            ))}
          </dl>
          <p className='mt-6 text-sm text-muted-foreground'>
            Pour modifier ces informations, écrivez-nous à{' '}
            <a
              className='font-medium text-primary hover:underline'
              href='mailto:contact@qanoune.com'
            >
              contact@qanoune.com
            </a>
            .{' '}
            <Link href='/'>
              <a className='font-medium text-primary hover:underline'>
                Retour au site
              </a>
            </Link>
          </p>
        </Card>
      )}
    </SpaceFrame>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const products = await api.getProducts({ orderBy: 'rank', order: 'asc' })
  return {
    props: {
      plans: products.items.filter(
        (item) => item.live && item.slug.startsWith('abonnement-'),
      ),
      orientation:
        products.items.find(
          (item) => item.live && item.slug.includes('orientation'),
        ) ?? null,
    },
  }
}

// The client space is a full-bleed shell: no public site header or footer.
Page.getLayout = (page: React.ReactNode) => page

export default Page
