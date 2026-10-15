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
} from 'react-icons/lu'

import { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { ProAccount, ProAccountPlanSubscription } from '@/api/models/proAccount'
import { AccountSpace } from '@/api/space.api'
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

import DocumentSlot from './DocumentSlot'
import { ProfileForm } from './profileMapping'
import { ProSection } from './Sidebar'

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

const EmptyState = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) => (
  <div className='ep_empty'>
    <span>{icon}</span>
    <h2>{title}</h2>
    <p>{children}</p>
  </div>
)

const AGENDA_FILTERS = [
  ['coming', 'À venir'],
  ['past', 'Passés'],
  ['all', 'Tous'],
] as const

type AgendaFilter = (typeof AGENDA_FILTERS)[number][0]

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
  const coming = confirmed.filter(
    (item) => new Date(item.endAt).getTime() >= Date.now(),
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
      .filter(
        (item) =>
          !['cancelled', 'expired', 'payment_failed'].includes(item.status),
      )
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
            !['cancelled', 'expired', 'payment_failed'].includes(item.status),
        )
        .reverse()
    }
    if (agendaFilter === 'past') {
      return sorted.filter((item) => new Date(item.endAt).getTime() < now)
    }
    return sorted
  }, [appointments, agendaFilter])

  return (
    <div className='ep_workspace'>
      <header className='ep_workspace_head'>
        <div>
          <p>ESPACE CABINET</p>
          <h1>{title}</h1>
          <span>{subtitle}</span>
        </div>
        <div className='ep_workspace_plan'>
          <span>{trial ? 'Essai 3 mois' : 'Plan actuel'}</span>
          <strong>{active?.plan?.displayName || 'Aucun plan actif'}</strong>
          {daysLeft !== null && <small>{daysLeft} jours restants</small>}
        </div>
      </header>

      {section === 'notifications' && (
        <div className='ep_feed'>
          <article>
            <LuShieldCheck />
            <div>
              <strong>
                {account.isConfirmed
                  ? 'Profil professionnel vérifié'
                  : 'Vérification du profil en cours'}
              </strong>
              <p>
                {account.isConfirmed
                  ? 'Votre fiche peut apparaître dans l’Annuaire Qanoune.'
                  : 'Complétez vos informations et vos documents pour accélérer la validation.'}
              </p>
            </div>
          </article>
          {missingDocuments.length > 0 && (
            <article>
              <LuAward />
              <div>
                <strong>
                  Document{missingDocuments.length > 1 ? 's' : ''} à envoyer
                </strong>
                <p>
                  Il manque : {missingDocuments.join(' et ')}.{' '}
                  <Link href='/espace-pro?section=documents'>
                    <a>Les téléverser</a>
                  </Link>
                </p>
              </div>
            </article>
          )}
          <article>
            <LuMessageSquare />
            <div>
              <strong>
                {messages.length} message{messages.length > 1 ? 's' : ''} reçu
                {messages.length > 1 ? 's' : ''}
              </strong>
              <p>
                <Link href='/espace-pro?section=messages'>
                  <a>Ouvrir la boîte de réception</a>
                </Link>
              </p>
            </div>
          </article>
          <article>
            <LuCalendarCheck />
            <div>
              <strong>{coming.length} rendez-vous à venir</strong>
              <p>Votre agenda est synchronisé avec les réservations reçues.</p>
            </div>
          </article>
          <article>
            <LuClock3 />
            <div>
              <strong>
                {trial && daysLeft !== null
                  ? `${daysLeft} jours d’essai restants`
                  : active?.expireAt
                    ? `Plan valable jusqu’au ${frenchDate(active.expireAt)}`
                    : 'Vérifiez votre abonnement'}
              </strong>
              <p>
                L’accès au tableau de bord suit le statut réel de votre
                abonnement.
              </p>
            </div>
          </article>
        </div>
      )}

      {section === 'messages' &&
        (messages.length ? (
          <section className='ep_data_card'>
            <div className='ep_data_head'>
              <div>
                <h2>Boîte de réception</h2>
                <p>Messages reçus depuis votre fiche Annuaire</p>
              </div>
              <span className='ep_data_badge'>{messages.length}</span>
            </div>
            <div className='ep_message_list'>
              {messages.map((message) => (
                <article key={message.id}>
                  <span className='ep_message_avatar'>
                    {message.senderFirstName?.[0]?.toUpperCase() || '?'}
                  </span>
                  <div>
                    <div className='ep_message_meta'>
                      <strong>
                        {[message.senderFirstName, message.senderLastName]
                          .filter(Boolean)
                          .join(' ')}
                      </strong>
                      <time dateTime={message.createdAt}>
                        {frenchDate(message.createdAt)}
                      </time>
                    </div>
                    <h3>{message.subject}</h3>
                    <p>{message.body}</p>
                    <p className='ep_message_from'>
                      {[message.senderCity, message.senderCountry]
                        .filter(Boolean)
                        .join(', ')}
                      {message.senderPhone ? ` · ${message.senderPhone}` : ''}
                    </p>
                    <a
                      href={`mailto:${message.senderEmail}?subject=${encodeURIComponent(
                        `Re: ${message.subject}`,
                      )}`}
                    >
                      Répondre · {message.reference}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <EmptyState icon={<LuMessageSquare />} title='Aucun nouveau message'>
            Les demandes envoyées depuis votre fiche apparaîtront ici dès leur
            réception.
          </EmptyState>
        ))}

      {section === 'agenda' && (
        <section className='ep_data_card'>
          <div className='ep_data_head'>
            <div>
              <h2>Agenda du cabinet</h2>
              <p>{coming.length} consultation(s) confirmée(s) à venir</p>
            </div>
            <span className='ep_data_badge'>
              {appointments.length} au total
            </span>
          </div>
          <div
            className='ep_tabs'
            role='tablist'
            aria-label='Filtrer les rendez-vous'
          >
            {AGENDA_FILTERS.map(([value, label]) => (
              <button
                type='button'
                role='tab'
                aria-selected={agendaFilter === value}
                className={agendaFilter === value ? 'is_active' : ''}
                key={value}
                onClick={() => setAgendaFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          {appointmentsLoading ? (
            <p className='ep_data_loading'>Chargement de l’agenda…</p>
          ) : visibleAppointments.length ? (
            <div className='ep_appointments'>
              {visibleAppointments.map((appointment) => (
                <article key={appointment.id}>
                  <time dateTime={appointment.startAt}>
                    <strong>
                      {new Date(appointment.startAt).toLocaleDateString(
                        'fr-FR',
                        {
                          day: '2-digit',
                          month: 'short',
                        },
                      )}
                    </strong>
                    <span>
                      {new Date(appointment.startAt).toLocaleTimeString(
                        'fr-FR',
                        {
                          hour: '2-digit',
                          minute: '2-digit',
                        },
                      )}
                    </span>
                  </time>
                  <div>
                    <h3>
                      {appointment.consultationType?.name ||
                        'Consultation Qanoune'}
                    </h3>
                    <p>
                      {[
                        appointment.clientAccount?.firstName,
                        appointment.clientAccount?.lastName,
                      ]
                        .filter(Boolean)
                        .join(' ') || 'Client Qanoune'}
                      {appointment.subject ? ` · ${appointment.subject}` : ''}
                    </p>
                    {appointment.meetLink &&
                      appointment.status === 'confirmed' && (
                        <a
                          className='ep_join'
                          href={appointment.meetLink}
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          <LuVideo /> Rejoindre la visio
                        </a>
                      )}
                  </div>
                  <span className={`ep_status is_${appointment.status}`}>
                    {statusLabel(appointment.status)}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<LuCalendarCheck />} title='Aucun rendez-vous'>
              {agendaFilter === 'coming'
                ? 'Les prochaines réservations apparaîtront automatiquement ici.'
                : 'Aucun rendez-vous dans cette liste.'}
            </EmptyState>
          )}
        </section>
      )}

      {section === 'documents' && (
        <>
          <p className='ep_alert is_pending'>
            <LuShieldCheck /> Chaque nouveau document est vérifié par l’équipe
            Qanoune. Pendant la vérification, votre fiche peut être masquée de
            l’Annuaire.
          </p>
          <div className='ep_doc_grid ep_doc_upload_grid'>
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
          <section className='ep_stat_grid'>
            <article>
              <LuCreditCard />
              <strong>{space?.subscription?.planDisplayName || '—'}</strong>
              <span>formule actuelle</span>
            </article>
            <article>
              <LuClock3 />
              <strong>{frenchDate(space?.subscription?.expireAt)}</strong>
              <span>prochaine échéance</span>
            </article>
            <article>
              <LuCheckCircle />
              <strong>{moneyTotals(space?.summary.totalPaid)}</strong>
              <span>total réglé</span>
            </article>
          </section>

          <section className='ep_data_card'>
            <div className='ep_data_head'>
              <div>
                <h2>Paiements</h2>
                <p>Chaque règlement lié à votre cabinet</p>
              </div>
              <span className='ep_data_badge'>
                {space?.payments.length ?? 0}
              </span>
            </div>
            {space?.payments.length ? (
              <div className='ep_ledger'>
                {space.payments.map((payment) => (
                  <article key={payment.id}>
                    <div>
                      <strong>{payment.label}</strong>
                      <p>
                        {frenchDateTime(payment.paidAt || payment.createdAt)} ·{' '}
                        {GATEWAY_LABELS[payment.gateway] ?? payment.gateway} ·{' '}
                        {payment.orderReference}
                      </p>
                    </div>
                    <span className={`ep_status is_${payment.status}`}>
                      {statusLabel(payment.status)}
                    </span>
                    <b>{money(payment.amount, payment.currency)}</b>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState icon={<LuCreditCard />} title='Aucun paiement'>
                {trial
                  ? 'Votre période d’essai est gratuite : aucun règlement n’est enregistré.'
                  : 'Vos règlements apparaîtront ici.'}
              </EmptyState>
            )}
          </section>

          {space && space.subscriptions.length > 0 && (
            <section className='ep_data_card'>
              <div className='ep_data_head'>
                <div>
                  <h2>Historique des formules</h2>
                  <p>Les périodes d’abonnement de votre cabinet</p>
                </div>
              </div>
              <div className='ep_ledger'>
                {space.subscriptions.map((item) => (
                  <article key={item.id}>
                    <div>
                      <strong>{item.planDisplayName || item.planName}</strong>
                      <p>
                        {frenchDate(item.startAt)} → {frenchDate(item.expireAt)}
                        {item.isRecurring ? ' · renouvelable' : ''}
                      </p>
                    </div>
                    <span className={`ep_status is_${item.status}`}>
                      {statusLabel(item.status)}
                    </span>
                    <b>{money(item.amount, item.currency)}</b>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {section === 'articles' && (
        <section className='ep_promo_card'>
          <div>
            <span className='ep_promo_icon'>
              <LuBookOpen />
            </span>
            <h2>Valorisez votre expertise</h2>
            <p>
              Créez et gérez vos publications depuis l’outil éditorial Qanoune.
              Les articles validés sont ensuite visibles dans les Guides.
            </p>
          </div>
          <a
            className='qa_btn is_primary'
            href='/admin/app/dashboard/resources/guides/articles'
          >
            Gérer mes articles <LuArrowRight />
          </a>
        </section>
      )}

      {section === 'statistics' && (
        <>
          <div className='ep_stat_grid'>
            <article>
              <LuTrendingUp />
              <strong>{form.visitCount}</strong>
              <span>visites du profil</span>
            </article>
            <article>
              <LuMousePointerClick />
              <strong>{form.phoneClickCount}</strong>
              <span>clics téléphone</span>
            </article>
            <article>
              <LuCalendarCheck />
              <strong>{appointments.length}</strong>
              <span>réservations reçues</span>
            </article>
            <article>
              <LuMessageSquare />
              <strong>{messages.length}</strong>
              <span>messages reçus</span>
            </article>
            <article>
              <LuCheckCircle />
              <strong>{completed.length}</strong>
              <span>consultations terminées</span>
            </article>
          </div>
          <section className='ep_chart_card' aria-label='Réservations par mois'>
            <div>
              <h2>Réservations par mois</h2>
              <p>Les six derniers mois, d’après votre agenda réel.</p>
            </div>
            <div
              className='ep_bars ep_bars_labeled'
              role='img'
              aria-label='Réservations par mois'
            >
              {monthly.map((month) => (
                <div key={month.key}>
                  <span
                    style={{
                      height: `${Math.max(month.height, month.count ? 8 : 2)}%`,
                    }}
                    title={`${month.count} réservation(s)`}
                  />
                  <small>{month.label}</small>
                  <b>{month.count}</b>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {section === 'certifications' && (
        <section className='ep_verify_card'>
          <span className={account.isConfirmed ? 'is_done' : ''}>
            <LuAward />
          </span>
          <div>
            <p>STATUT DU CABINET</p>
            <h2>
              {account.isConfirmed ? 'Cabinet vérifié' : 'Validation en cours'}
            </h2>
            <span>
              {account.isConfirmed
                ? 'Votre identité professionnelle a été validée par Qanoune.'
                : missingDocuments.length
                  ? `Il manque : ${missingDocuments.join(' et ')}.`
                  : 'L’équipe Qanoune vérifie vos informations et vos justificatifs.'}
            </span>
          </div>
        </section>
      )}

      {section === 'site' && (
        <section className='ep_public_card'>
          <div className='ep_public_preview'>
            <span>
              {(form.firstName[0] || '').toUpperCase()}
              {(form.lastName[0] || '').toUpperCase()}
            </span>
            <div>
              <h2>{`${form.firstName} ${form.lastName}`.trim()}</h2>
              <p>{form.profession || 'Professionnel Qanoune'}</p>
              <small>
                {[form.address.city, form.address.country]
                  .filter(Boolean)
                  .join(', ')}
              </small>
              {!account.isConfirmed && (
                <small className='ep_public_warning'>
                  Votre fiche n’est pas encore visible dans l’Annuaire : elle le
                  sera dès sa validation.
                </small>
              )}
            </div>
          </div>
          <Link href={`/annuaire/${account.id}`}>
            <a className='qa_btn is_primary'>
              Ouvrir ma fiche <LuExternalLink />
            </a>
          </Link>
        </section>
      )}

      {section === 'help' && (
        <div className='ep_help_grid'>
          <Link href='/faq'>
            <a>
              <LuHelpCircle />
              <div>
                <h2>Questions fréquentes</h2>
                <p>
                  Retrouvez les réponses sur les profils, plans et paiements.
                </p>
              </div>
              <LuArrowRight />
            </a>
          </Link>
          <a href='mailto:contact@qanoune.com'>
            <LuMessageSquare />
            <div>
              <h2>Contacter Qanoune</h2>
              <p>Notre équipe vous accompagne pour votre espace cabinet.</p>
            </div>
            <LuArrowRight />
          </a>
        </div>
      )}
    </div>
  )
}

export default DashboardSection
