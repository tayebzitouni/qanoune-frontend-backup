import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuBell,
  LuCalendar,
  LuCalendarCheck,
  LuCreditCard,
  LuLayoutDashboard,
  LuMessageSquare,
  LuRefreshCw,
  LuSparkles,
  LuUser,
  LuVideo,
  LuClock,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import BookingAPI, { BookingError } from '@/api/booking.api'
import { isComingSoonPlan } from '@/api/comingSoon'
import { Product } from '@/api/models/product'
import { groupThousands } from '@/api/planPricing'
import SpaceAPI, { AccountSpace, SpaceAppointment } from '@/api/space.api'
import AppointmentsSection, {
  AppointmentCard,
  isCancellable,
  slotHref,
} from '@/components/Client/AppointmentsSection'
import CalendarSection from '@/components/Client/CalendarSection'
import ConsumptionTimeline from '@/components/Client/ConsumptionTimeline'
import MessagesSection from '@/components/Client/MessagesSection'
import PaymentsSection from '@/components/Client/PaymentsSection'
import ClientProfileEditor from '@/components/Client/ProfileEditor'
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
  Fact,
  Hero,
  Notice,
  Progress,
  Skeletons,
  cx,
} from '@/components/Lv/ui'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import ConsultationPanel from '@/components/Space/ConsultationPanel'
import {
  frenchDate,
  frenchDateTime,
  moneyTotals,
} from '@/components/Space/format'
import MeetLinkLine from '@/components/Space/MeetLinkLine'
import MyEvents from '@/components/Space/MyEvents'
import {
  NotificationBell,
  NotificationsPanel,
} from '@/components/Space/Notifications'
import { DateTile, timeOf } from '@/components/Space/parts'

type Props = { plans: Product[]; orientation: Product | null }

type Section =
  | 'overview'
  | 'appointments'
  | 'calendar'
  | 'events'
  | 'payments'
  | 'messages'
  | 'plans'
  | 'notifications'
  | 'profile'

const SECTIONS: {
  key: Section
  label: string
  icon: NavGroup['items'][0]['icon']
}[] = [
  { key: 'overview', label: 'Aperçu', icon: LuLayoutDashboard },
  { key: 'appointments', label: 'Rendez-vous', icon: LuCalendarCheck },
  { key: 'calendar', label: 'Calendrier', icon: LuCalendar },
  { key: 'events', label: 'Mes événements', icon: LuVideo },
  { key: 'payments', label: 'Paiements', icon: LuCreditCard },
  { key: 'messages', label: 'Messages', icon: LuMessageSquare },
  { key: 'plans', label: 'Mon offre', icon: LuSparkles },
  { key: 'notifications', label: 'Notifications', icon: LuBell },
  { key: 'profile', label: 'Mon profil', icon: LuUser },
]

const hrefFor = (section: Section): string =>
  section === 'overview' ? '/mon-espace' : `/mon-espace?section=${section}`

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
  const [openConsultation, setOpenConsultation] = useState<string | null>(null)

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

  // A booking, a change or a cancellation made elsewhere (another tab, the
  // e-mail link, the team) shows here without a manual reload: the space is read
  // again when the visitor returns to it, and every minute while it stays open.
  useEffect(() => {
    if (!session || accountType !== 'CLIENT') return undefined
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      SpaceAPI.mine()
        .then(setSpace)
        .catch(() => undefined)
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    const timer = window.setInterval(refresh, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
      window.clearInterval(timer)
    }
  }, [session, accountType])

  // Soonest first: the next one is the first. Only bookings that have a time:
  // a paid one still waiting for its slot is listed apart, below.
  const upcomingList = useMemo(
    () =>
      (space?.appointments ?? [])
        .filter((item) => isCancellable(item) && item.startAt)
        .sort(
          (left, right) =>
            new Date(left.startAt as string).getTime() -
            new Date(right.startAt as string).getTime(),
        ),
    [space],
  )
  const next = upcomingList[0]

  // Paid, and the client has still to choose the day and the hour.
  const toSchedule = useMemo(
    () =>
      (space?.appointments ?? []).filter(
        (item) => item.side === 'client' && item.status === 'awaiting_slot',
      ),
    [space],
  )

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
    if (toSchedule.length) {
      items.push(
        `${toSchedule.length} consultation${toSchedule.length > 1 ? 's' : ''} réglée${toSchedule.length > 1 ? 's' : ''} : choisissez le jour et l’heure.`,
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
  }, [space, upcomingList, toSchedule])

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
        appointment.startAt
          ? `Annuler le rendez-vous du ${frenchDateTime(appointment.startAt)} ?`
          : 'Annuler cette réservation ? Vous n’avez pas encore choisi de créneau : elle vous sera remboursée.',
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
          item.key === 'appointments' && upcomingList.length + toSchedule.length
            ? upcomingList.length + toSchedule.length
            : undefined,
      })),
    },
  ]

  const heroActions = (
    <ButtonLink href='/reservation?offer=subscription' variant='gold'>
      Réserver une consultation <LuArrowRight />
    </ButtonLink>
  )

  const hero = {
    overview: {
      title: `Bonjour ${account?.firstName || session?.firstName || ''}`,
      subtitle: account
        ? `Membre depuis le ${frenchDate(account.memberSince)}. Retrouvez ici votre abonnement, vos rendez-vous et vos paiements.`
        : 'Suivez votre abonnement et vos consultations sans perdre le fil.',
    },
    calendar: {
      title: 'Mon calendrier',
      subtitle:
        'Vos consultations jour par jour, à jour dès qu’une réservation, un changement ou une annulation est enregistré.',
    },
    appointments: {
      title: 'Mes rendez-vous',
      subtitle:
        'Vos consultations passées et à venir, avec le compte rendu de votre cabinet.',
    },
    events: {
      title: 'Mes événements',
      subtitle:
        'Vos webinaires et workshops, avec le lien Google Meet pour les rejoindre.',
    },
    payments: {
      title: 'Paiements',
      subtitle:
        'Chaque règlement, son reçu, ses remboursements et vos périodes d’abonnement.',
    },
    messages: {
      title: 'Messages',
      subtitle: 'Vos échanges avec les cabinets que vous avez contactés.',
    },
    notifications: {
      title: 'Notifications',
      subtitle:
        'Vos rendez-vous, comptes rendus, paiements et remboursements : tout ce qui s’est passé.',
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
      headerExtra={<NotificationBell allHref={hrefFor('notifications')} />}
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
          {toSchedule.map((appointment) => (
            <div
              key={appointment.id}
              className='mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-gold bg-gold/10 p-4'
            >
              <DateTile iso={null} />
              <div className='min-w-[12rem] flex-1'>
                <p className='text-sm font-semibold text-primary-deep'>
                  {appointment.consultationType || 'Consultation'} — à planifier
                </p>
                <p className='text-sm text-muted-foreground'>
                  {appointment.priceAmount
                    ? 'Votre paiement est reçu.'
                    : 'Cette consultation est incluse dans votre abonnement.'}{' '}
                  Choisissez le jour et l’heure : le lien Google Meet vous est
                  alors envoyé par e-mail et ajouté ici.
                </p>
              </div>
              {slotHref(appointment) && (
                <ButtonLink href={slotHref(appointment) as string}>
                  Choisir mon créneau <LuArrowRight />
                </ButtonLink>
              )}
            </div>
          ))}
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
                    <DateTile iso={next.startAt} timezone={next.timezone} />
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-semibold text-primary-deep'>
                        {next.consultationType || 'Consultation'}
                      </p>
                      <p className='truncate text-sm text-muted-foreground'>
                        {timeOf(next.startAt, next.timezone)} · avec{' '}
                        {next.counterpart}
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
                  {next.meetLink && next.status === 'confirmed' && (
                    <MeetLinkLine className='mt-2' link={next.meetLink} />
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

          <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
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
                  {upcomingList.slice(0, 3).map((appointment) => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      cancelling={cancelling}
                      onOpen={setOpenConsultation}
                      onCancel={cancelBooking}
                    />
                  ))}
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

      {space && account && section === 'appointments' && (
        <AppointmentsSection
          appointments={space.appointments}
          cancelling={cancelling}
          onOpen={setOpenConsultation}
          onCancel={cancelBooking}
        />
      )}

      {space && account && section === 'calendar' && (
        <CalendarSection
          appointments={space.appointments.filter(
            (item) => item.side === 'client',
          )}
          cancelling={cancelling}
          onOpen={setOpenConsultation}
          onCancel={cancelBooking}
        />
      )}

      {space && account && section === 'payments' && (
        <PaymentsSection
          space={space}
          onOpenConsultation={setOpenConsultation}
        />
      )}

      {section === 'events' && <MyEvents />}

      {section === 'messages' && <MessagesSection />}

      {section === 'notifications' && <NotificationsPanel />}

      {space && account && section === 'plans' && (
        <>
          <div className='mb-6'>
            <ConsumptionTimeline space={space} />
          </div>
          <p className='mb-4 text-sm text-muted-foreground'>
            Le paiement se fait sur la page sécurisée de notre prestataire.
          </p>
          <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {plans.map((plan) => {
              const current = activePlanName === plan.slug
              // Not on sale yet: shown veiled behind a label, like on the service page.
              const soon = isComingSoonPlan(plan.slug)
              return (
                <article
                  key={plan.id}
                  className={cx(
                    'relative flex flex-col rounded-2xl border bg-card p-5 shadow-card',
                    current
                      ? 'border-gold ring-1 ring-gold/50'
                      : 'border-border',
                  )}
                >
                  <div
                    className={cx(
                      'flex flex-1 flex-col',
                      soon &&
                        'pointer-events-none select-none opacity-55 blur-[3px] saturate-75',
                    )}
                    aria-hidden={soon || undefined}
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
                    <p className='mt-4 text-primary-deep'>
                      <span className='block text-2xl font-semibold'>
                        {plan.price} €
                      </span>
                      {plan.priceDzd ? (
                        <span className='block text-sm font-medium text-muted-foreground'>
                          {groupThousands(plan.priceDzd)} DZD
                        </span>
                      ) : null}
                    </p>
                    <Button
                      className='mt-4 w-full'
                      onClick={() => changePlan(plan.id)}
                      disabled={Boolean(changing) || soon}
                      tabIndex={soon ? -1 : undefined}
                    >
                      <LuRefreshCw />{' '}
                      {changing === plan.id
                        ? 'Redirection…'
                        : current
                          ? 'Renouveler'
                          : 'Choisir ce plan'}
                    </Button>
                  </div>
                  {soon && (
                    <div className='absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 p-4 text-center'>
                      <span className='inline-flex items-center gap-2 rounded-full bg-primary-deep px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lift'>
                        <LuClock /> Bientôt disponible
                      </span>
                      <p className='rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium text-primary-deep'>
                        Ce forfait sera ouvert prochainement.
                      </p>
                    </div>
                  )}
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
            <Fact label='E-mail (identifiant)'>
              {account.email || 'Non renseigné'}
            </Fact>
            <Fact label='Membre depuis'>{frenchDate(account.memberSince)}</Fact>
          </dl>
          <ClientProfileEditor onSaved={load} />
          <p className='mt-6 text-sm text-muted-foreground'>
            <Link href='/'>
              <a className='font-medium text-primary hover:underline'>
                Retour au site
              </a>
            </Link>
          </p>
        </Card>
      )}

      {openConsultation && (
        <ConsultationPanel
          appointmentId={openConsultation}
          onClose={() => setOpenConsultation(null)}
          onChanged={load}
        />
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
