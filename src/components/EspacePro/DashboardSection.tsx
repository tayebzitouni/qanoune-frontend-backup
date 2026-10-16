import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuAward,
  LuBookOpen,
  LuCalendarCheck,
  LuCheckCircle,
  LuClock3,
  LuCreditCard,
  LuExternalLink,
  LuHelpCircle,
  LuMessageSquare,
  LuMousePointerClick,
  LuShieldCheck,
  LuTrendingUp,
  LuVideo,
  LuWallet,
} from 'react-icons/lu'

import { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { ProAccount, ProAccountPlanSubscription } from '@/api/models/proAccount'
import SpaceAPI, { AccountSpace } from '@/api/space.api'
import { statusTone } from '@/components/Admin/labels'
import {
  Avatar,
  Badge,
  ButtonLink,
  Card,
  CardLink,
  EmptyState,
  Hero,
  Notice,
  Skeletons,
  StatCard,
  cx,
} from '@/components/Lv/ui'
import WeekEditor from '@/components/Lv/WeekEditor'
import {
  GATEWAY_LABELS,
  frenchDate,
  frenchDateTime,
  lastMonths,
  money,
  monthKey,
  moneyTotals,
  statusLabel,
} from '@/components/Space/format'

import { ProSection, hrefFor } from './cabinetNav'
import DocumentSlot from './DocumentSlot'
import { ProfileForm } from './profileMapping'

type Props = {
  section: Exclude<ProSection, 'home'>
  account: ProAccount
  form: ProfileForm
  appointments: Appointment[]
  appointmentsLoading: boolean
  messages: ProfessionalInboxMessage[]
  space: AccountSpace | null
  /** Reload the account after a document was sent. */
  onDocumentUploaded: () => void | Promise<void>
}

const TITLES: Record<Exclude<ProSection, 'home'>, [string, string]> = {
  dashboard: ['Tableau de bord', 'Votre cabinet en un coup d’œil.'],
  notifications: [
    'Notifications',
    'Les informations importantes de votre cabinet, au même endroit.',
  ],
  messages: [
    'Messages',
    'Les prises de contact reçues depuis votre fiche Annuaire.',
  ],
  agenda: [
    'Rendez-vous',
    'Suivez les consultations réservées avec votre cabinet.',
  ],
  availability: [
    'Disponibilités',
    'Les plages sur lesquelles les clients peuvent réserver.',
  ],
  documents: [
    'Documents',
    'Envoyez et suivez les pièces nécessaires à la validation de votre profil.',
  ],
  billing: [
    'Abonnement et paiements',
    'Votre formule, ses échéances et l’historique de vos règlements.',
  ],
  articles: [
    'Articles et publications',
    'Partagez votre expertise et retrouvez vos contenus Qanoune.',
  ],
  statistics: [
    'Statistiques',
    'Mesurez la visibilité de votre profil avec des données réelles.',
  ],
  certifications: [
    'Certifications',
    'État de vérification de votre identité et de votre activité.',
  ],
  site: [
    'Ma fiche publique',
    'Prévisualisez ce que les visiteurs voient dans l’Annuaire.',
  ],
  help: ['Aide', 'Retrouvez rapidement les réponses et l’assistance Qanoune.'],
}

const usableSubscription = (
  subscriptions: ProAccountPlanSubscription[] = [],
): ProAccountPlanSubscription | null =>
  subscriptions
    .filter((subscription) => {
      if (subscription.status !== 'succeed' || subscription.canceledAt)
        return false
      if (!subscription.expireAt) return true
      return new Date(subscription.expireAt).getTime() >= Date.now()
    })
    .sort(
      (left, right) =>
        new Date(right.startAt || 0).getTime() -
        new Date(left.startAt || 0).getTime(),
    )[0] ?? null

const INACTIVE = ['cancelled', 'expired', 'payment_failed']

const AGENDA_FILTERS = [
  ['coming', 'À venir'],
  ['past', 'Passés'],
  ['all', 'Tous'],
] as const

type AgendaFilter = (typeof AGENDA_FILTERS)[number][0]

const clientName = (appointment: Appointment): string =>
  [appointment.clientAccount?.firstName, appointment.clientAccount?.lastName]
    .filter(Boolean)
    .join(' ') || 'Client Qanoune'

const timeOf = (iso: string): string =>
  new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

/** The day and month of an appointment, as a small badge. */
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

const Row = ({
  icon,
  title,
  children,
  tone = 'info',
}: {
  icon: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  tone?: 'info' | 'warn' | 'success'
}) => (
  <li className='flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-card'>
    <span
      className={cx(
        'grid size-9 shrink-0 place-items-center rounded-lg [&_svg]:size-4',
        tone === 'warn' && 'bg-gold/20 text-gold-foreground',
        tone === 'success' && 'bg-success/12 text-success',
        tone === 'info' && 'bg-primary-soft text-primary',
      )}
    >
      {icon}
    </span>
    <div className='min-w-0'>
      <p className='text-sm font-medium text-primary-deep'>{title}</p>
      {children && (
        <p className='mt-0.5 text-sm text-muted-foreground'>{children}</p>
      )}
    </div>
  </li>
)

const AppointmentRow = ({ appointment }: { appointment: Appointment }) => (
  <article className='flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'>
    <DateTile iso={appointment.startAt} />
    <div className='min-w-0 flex-1'>
      <h3 className='truncate text-sm font-semibold text-primary-deep'>
        {appointment.consultationType?.name || 'Consultation Qanoune'}
      </h3>
      <p className='truncate text-sm text-muted-foreground'>
        {timeOf(appointment.startAt)} · {clientName(appointment)}
        {appointment.subject ? ` · ${appointment.subject}` : ''}
      </p>
      {appointment.meetLink && appointment.status === 'confirmed' && (
        <a
          className='mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline'
          href={appointment.meetLink}
          target='_blank'
          rel='noopener noreferrer'
        >
          <LuVideo className='size-4' /> Rejoindre la visio
        </a>
      )}
    </div>
    <Badge tone={statusTone(appointment.status)}>
      {statusLabel(appointment.status)}
    </Badge>
  </article>
)

/** One block of a ledger: a label, a line of detail, a status and an amount. */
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

const DashboardSection = ({
  section,
  account,
  form,
  appointments,
  appointmentsLoading,
  messages,
  space,
  onDocumentUploaded,
}: Props) => {
  const [title, subtitle] = TITLES[section]
  const [agendaFilter, setAgendaFilter] = useState<AgendaFilter>('coming')
  const active = usableSubscription(account.planSubscriptions)
  const confirmed = appointments.filter((item) => item.status === 'confirmed')
  const completed = appointments.filter((item) => item.status === 'completed')
  const coming = confirmed
    .filter((item) => new Date(item.endAt).getTime() >= Date.now())
    .sort(
      (left, right) =>
        new Date(left.startAt).getTime() - new Date(right.startAt).getTime(),
    )
  const trial = active?.plan?.name === 'plan-marhaba'
  const daysLeft = active?.expireAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(active.expireAt).getTime() - Date.now()) /
            (24 * 60 * 60 * 1000),
        ),
      )
    : null
  const missingDocuments = [
    !account.cardId && 'carte d’identité',
    !account.cardPro && 'carte professionnelle',
  ].filter(Boolean) as string[]

  // Real months, real counts: bookings received per month over the last six.
  const monthly = useMemo(() => {
    const months = lastMonths(6)
    const counts = new Map(months.map((month) => [month.key, 0]))
    appointments
      .filter((item) => !INACTIVE.includes(item.status))
      .forEach((item) => {
        const key = monthKey(item.startAt)
        if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1)
      })
    const peak = Math.max(1, ...Array.from(counts.values()))
    return months.map((month) => ({
      ...month,
      count: counts.get(month.key) ?? 0,
      height: Math.round(((counts.get(month.key) ?? 0) / peak) * 100),
    }))
  }, [appointments])

  const visibleAppointments = useMemo(() => {
    const now = Date.now()
    const sorted = [...appointments].sort(
      (left, right) =>
        new Date(right.startAt).getTime() - new Date(left.startAt).getTime(),
    )
    if (agendaFilter === 'coming') {
      return sorted
        .filter(
          (item) =>
            new Date(item.endAt).getTime() >= now &&
            !INACTIVE.includes(item.status),
        )
        .reverse()
    }
    if (agendaFilter === 'past') {
      return sorted.filter((item) => new Date(item.endAt).getTime() < now)
    }
    return sorted
  }, [appointments, agendaFilter])

  const planBadge = (
    <span className='rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium text-primary-foreground'>
      {trial ? 'Essai 3 mois' : 'Plan'} ·{' '}
      {active?.plan?.displayName || 'Aucun plan actif'}
      {daysLeft !== null ? ` · ${daysLeft} j restants` : ''}
    </span>
  )

  return (
    <>
      <Hero title={title} subtitle={subtitle} actions={planBadge} />

      {section === 'dashboard' && (
        <>
          {!account.isConfirmed && (
            <Notice tone='warn'>
              Votre fiche n’est pas encore visible dans l’Annuaire : elle le
              sera dès que l’équipe Qanoune aura validé votre compte.
              {missingDocuments.length > 0 &&
                ` Il manque : ${missingDocuments.join(' et ')}.`}{' '}
              <Link href={hrefFor('documents')}>
                <a className='font-medium underline'>Voir mes documents</a>
              </Link>
            </Notice>
          )}

          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
            <StatCard
              icon={<LuCalendarCheck />}
              value={coming.length}
              label='Rendez-vous à venir'
              hint={
                coming[0]
                  ? `Prochain : ${frenchDateTime(coming[0].startAt)}`
                  : undefined
              }
            />
            <StatCard
              icon={<LuMessageSquare />}
              value={messages.length}
              label='Messages reçus'
            />
            <StatCard
              icon={<LuWallet />}
              value={moneyTotals(space?.summary.totalPaid)}
              label='Total réglé'
            />
            <StatCard
              icon={<LuTrendingUp />}
              value={form.visitCount}
              label='Visites de la fiche'
              hint={`${form.phoneClickCount} clic(s) téléphone`}
            />
          </div>

          <div className='mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
            <Card
              title='Prochains rendez-vous'
              action={<CardLink href={hrefFor('agenda')}>Tout voir</CardLink>}
            >
              {appointmentsLoading ? (
                <Skeletons count={3} />
              ) : coming.length ? (
                <div className='space-y-3'>
                  {coming.slice(0, 4).map((appointment) => (
                    <AppointmentRow
                      key={appointment.id}
                      appointment={appointment}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<LuCalendarCheck />}
                  title='Aucun rendez-vous à venir'
                >
                  Les prochaines réservations apparaîtront ici.
                </EmptyState>
              )}
            </Card>

            <div className='space-y-6'>
              <Card
                title='Mon abonnement'
                action={<CardLink href={hrefFor('billing')}>Détails</CardLink>}
              >
                <p className='text-lg font-semibold text-primary-deep'>
                  {active?.plan?.displayName || 'Aucun plan actif'}
                </p>
                <p className='mt-1 text-sm text-muted-foreground'>
                  {active?.expireAt
                    ? `Valable jusqu’au ${frenchDate(active.expireAt)}`
                    : 'Choisissez une formule pour apparaître dans l’Annuaire.'}
                </p>
              </Card>
              <Card title='Raccourcis'>
                <div className='flex flex-wrap gap-2'>
                  <ButtonLink href={hrefFor('availability')} variant='outline'>
                    Mes disponibilités
                  </ButtonLink>
                  <ButtonLink href={hrefFor('home')} variant='outline'>
                    Modifier mon profil
                  </ButtonLink>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      {section === 'notifications' && (
        <ul className='space-y-3'>
          <Row
            icon={<LuShieldCheck />}
            tone={account.isConfirmed ? 'success' : 'warn'}
            title={
              account.isConfirmed
                ? 'Profil professionnel vérifié'
                : 'Vérification du profil en cours'
            }
          >
            {account.isConfirmed
              ? 'Votre fiche peut apparaître dans l’Annuaire Qanoune.'
              : 'Complétez vos informations et vos documents pour accélérer la validation.'}
          </Row>
          {missingDocuments.length > 0 && (
            <Row
              icon={<LuAward />}
              tone='warn'
              title={`Document${missingDocuments.length > 1 ? 's' : ''} à envoyer`}
            >
              Il manque : {missingDocuments.join(' et ')}.{' '}
              <Link href={hrefFor('documents')}>
                <a className='font-medium text-primary hover:underline'>
                  Les téléverser
                </a>
              </Link>
            </Row>
          )}
          <Row
            icon={<LuMessageSquare />}
            title={`${messages.length} message${messages.length > 1 ? 's' : ''} reçu${messages.length > 1 ? 's' : ''}`}
          >
            <Link href={hrefFor('messages')}>
              <a className='font-medium text-primary hover:underline'>
                Ouvrir la boîte de réception
              </a>
            </Link>
          </Row>
          <Row
            icon={<LuCalendarCheck />}
            title={`${coming.length} rendez-vous à venir`}
          >
            Votre agenda est synchronisé avec les réservations reçues.
          </Row>
          <Row
            icon={<LuClock3 />}
            title={
              trial && daysLeft !== null
                ? `${daysLeft} jours d’essai restants`
                : active?.expireAt
                  ? `Plan valable jusqu’au ${frenchDate(active.expireAt)}`
                  : 'Vérifiez votre abonnement'
            }
          >
            L’accès au tableau de bord suit le statut réel de votre abonnement.
          </Row>
        </ul>
      )}

      {section === 'messages' &&
        (messages.length ? (
          <Card
            title='Boîte de réception'
            action={<Badge tone='info'>{messages.length}</Badge>}
          >
            <ul className='divide-y divide-border'>
              {messages.map((message) => {
                const sender = [message.senderFirstName, message.senderLastName]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <li key={message.id} className='flex gap-3 py-4 first:pt-0'>
                    <Avatar name={sender || '?'} />
                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-baseline justify-between gap-2'>
                        <p className='text-sm font-semibold text-primary-deep'>
                          {sender}
                        </p>
                        <time
                          dateTime={message.createdAt}
                          className='text-xs text-muted-foreground'
                        >
                          {frenchDate(message.createdAt)}
                        </time>
                      </div>
                      <h3 className='text-sm font-medium'>{message.subject}</h3>
                      <p className='mt-1 whitespace-pre-line text-sm text-muted-foreground'>
                        {message.body}
                      </p>
                      <p className='mt-1 text-xs text-muted-foreground'>
                        {[message.senderCity, message.senderCountry]
                          .filter(Boolean)
                          .join(', ')}
                        {message.senderPhone ? ` · ${message.senderPhone}` : ''}
                      </p>
                      <a
                        className='mt-2 inline-block text-sm font-medium text-primary hover:underline'
                        href={`mailto:${message.senderEmail}?subject=${encodeURIComponent(
                          `Re: ${message.subject}`,
                        )}`}
                      >
                        Répondre · {message.reference}
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>
        ) : (
          <EmptyState icon={<LuMessageSquare />} title='Aucun nouveau message'>
            Les demandes envoyées depuis votre fiche apparaîtront ici dès leur
            réception.
          </EmptyState>
        ))}

      {section === 'agenda' && (
        <>
          <div
            className='mb-4 flex flex-wrap items-center gap-2'
            role='tablist'
            aria-label='Filtrer les rendez-vous'
          >
            {AGENDA_FILTERS.map(([value, label]) => (
              <button
                type='button'
                role='tab'
                aria-selected={agendaFilter === value}
                key={value}
                onClick={() => setAgendaFilter(value)}
                className={cx(
                  'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                  agendaFilter === value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-primary-deep ring-1 ring-border hover:bg-primary-soft',
                )}
              >
                {label}
              </button>
            ))}
            <span className='ml-auto text-sm text-muted-foreground'>
              {coming.length} à venir · {appointments.length} au total
            </span>
          </div>
          {appointmentsLoading ? (
            <Skeletons count={4} />
          ) : visibleAppointments.length ? (
            <div className='space-y-3'>
              {visibleAppointments.map((appointment) => (
                <AppointmentRow
                  key={appointment.id}
                  appointment={appointment}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={<LuCalendarCheck />} title='Aucun rendez-vous'>
              {agendaFilter === 'coming'
                ? 'Les prochaines réservations apparaîtront automatiquement ici.'
                : 'Aucun rendez-vous dans cette liste.'}
            </EmptyState>
          )}
        </>
      )}

      {section === 'availability' && (
        <Card title='Horaires hebdomadaires'>
          <WeekEditor
            load={SpaceAPI.hours}
            save={SpaceAPI.saveHours}
            savedMessage='Disponibilités enregistrées : les clients ne verront que ces plages.'
          />
        </Card>
      )}

      {section === 'documents' && (
        <>
          <Notice tone='warn'>
            Chaque nouveau document est vérifié par l’équipe Qanoune. Pendant la
            vérification, votre fiche peut être masquée de l’Annuaire.
          </Notice>
          <div className='grid gap-4 sm:grid-cols-2'>
            <DocumentSlot
              kind='identity'
              label='Pièce d’identité'
              present={Boolean(account.cardId)}
              onUploaded={onDocumentUploaded}
            />
            <DocumentSlot
              kind='professional'
              label='Carte professionnelle'
              present={Boolean(account.cardPro)}
              onUploaded={onDocumentUploaded}
            />
          </div>
        </>
      )}

      {section === 'billing' && (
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
              title='Paiements'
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

      {section === 'articles' && (
        <Card>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex gap-4'>
              <span className='grid size-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-foreground [&_svg]:size-5'>
                <LuBookOpen />
              </span>
              <div>
                <h2 className='text-base font-semibold text-primary-deep'>
                  Valorisez votre expertise
                </h2>
                <p className='mt-1 max-w-xl text-sm text-muted-foreground'>
                  Créez et gérez vos publications depuis l’outil éditorial
                  Qanoune. Les articles validés sont ensuite visibles dans les
                  Guides.
                </p>
              </div>
            </div>
            <ButtonLink href='/admin/app/dashboard/resources/guides/articles'>
              Gérer mes articles <LuArrowRight />
            </ButtonLink>
          </div>
        </Card>
      )}

      {section === 'statistics' && (
        <>
          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-5'>
            <StatCard
              icon={<LuTrendingUp />}
              value={form.visitCount}
              label='Visites du profil'
            />
            <StatCard
              icon={<LuMousePointerClick />}
              value={form.phoneClickCount}
              label='Clics téléphone'
            />
            <StatCard
              icon={<LuCalendarCheck />}
              value={appointments.length}
              label='Réservations reçues'
            />
            <StatCard
              icon={<LuMessageSquare />}
              value={messages.length}
              label='Messages reçus'
            />
            <StatCard
              icon={<LuCheckCircle />}
              value={completed.length}
              label='Consultations terminées'
            />
          </div>
          <Card className='mt-6' title='Réservations par mois'>
            <p className='mb-4 text-sm text-muted-foreground'>
              Les six derniers mois, d’après votre agenda réel.
            </p>
            <div
              className='flex h-48 items-end gap-3'
              role='img'
              aria-label='Réservations par mois'
            >
              {monthly.map((month) => (
                <div
                  key={month.key}
                  className='flex h-full flex-1 flex-col items-center justify-end gap-1'
                >
                  <b className='text-xs text-primary-deep'>{month.count}</b>
                  <span
                    className='bg-hero-gradient w-full max-w-12 rounded-t-lg'
                    style={{
                      height: `${Math.max(month.height, month.count ? 8 : 2)}%`,
                    }}
                    title={`${month.count} réservation(s)`}
                  />
                  <small className='text-xs capitalize text-muted-foreground'>
                    {month.label}
                  </small>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {section === 'certifications' && (
        <Card>
          <div className='flex items-center gap-4'>
            <span
              className={cx(
                'grid size-14 shrink-0 place-items-center rounded-2xl [&_svg]:size-6',
                account.isConfirmed
                  ? 'bg-success/12 text-success'
                  : 'bg-gold/20 text-gold-foreground',
              )}
            >
              <LuAward />
            </span>
            <div>
              <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Statut du cabinet
              </p>
              <h2 className='text-lg font-semibold text-primary-deep'>
                {account.isConfirmed
                  ? 'Cabinet vérifié'
                  : 'Validation en cours'}
              </h2>
              <p className='text-sm text-muted-foreground'>
                {account.isConfirmed
                  ? 'Votre identité professionnelle a été validée par Qanoune.'
                  : missingDocuments.length
                    ? `Il manque : ${missingDocuments.join(' et ')}.`
                    : 'L’équipe Qanoune vérifie vos informations et vos justificatifs.'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {section === 'site' && (
        <Card>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
              <Avatar
                size='lg'
                name={`${form.firstName} ${form.lastName}`.trim() || '?'}
              />
              <div>
                <h2 className='text-lg font-semibold text-primary-deep'>
                  {`${form.firstName} ${form.lastName}`.trim()}
                </h2>
                <p className='text-sm text-muted-foreground'>
                  {form.profession || 'Professionnel Qanoune'}
                </p>
                <p className='text-xs text-muted-foreground'>
                  {[form.address.city, form.address.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            </div>
            <ButtonLink href={`/annuaire/${account.id}`}>
              Ouvrir ma fiche <LuExternalLink />
            </ButtonLink>
          </div>
          {!account.isConfirmed && (
            <div className='mt-4'>
              <Notice tone='warn'>
                Votre fiche n’est pas encore visible dans l’Annuaire : elle le
                sera dès sa validation par l’équipe Qanoune.
              </Notice>
            </div>
          )}
        </Card>
      )}

      {section === 'help' && (
        <div className='grid gap-4 md:grid-cols-2'>
          {[
            {
              href: '/faq',
              icon: <LuHelpCircle />,
              title: 'Questions fréquentes',
              text: 'Retrouvez les réponses sur les profils, plans et paiements.',
            },
            {
              href: 'mailto:contact@qanoune.com',
              icon: <LuMessageSquare />,
              title: 'Contacter Qanoune',
              text: 'Notre équipe vous accompagne pour votre espace cabinet.',
            },
          ].map((item) => (
            <ButtonLink
              key={item.href}
              href={item.href}
              variant='outline'
              className='!h-auto justify-start !whitespace-normal !rounded-2xl p-5 text-left'
            >
              <span className='grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5'>
                {item.icon}
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-base font-semibold text-primary-deep'>
                  {item.title}
                </span>
                <span className='block text-sm font-normal text-muted-foreground'>
                  {item.text}
                </span>
              </span>
              <LuArrowRight />
            </ButtonLink>
          ))}
        </div>
      )}
    </>
  )
}

export default DashboardSection
