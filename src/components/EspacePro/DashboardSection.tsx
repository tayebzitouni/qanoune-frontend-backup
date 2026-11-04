import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuAward,
  LuCalendarCheck,
  LuClock3,
  LuExternalLink,
  LuHelpCircle,
  LuMessageSquare,
  LuShieldCheck,
  LuTrendingUp,
  LuVideo,
} from 'react-icons/lu'

import BookingAPI, { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { ProAccount, ProAccountPlanSubscription } from '@/api/models/proAccount'
import { AccountSpace } from '@/api/space.api'
import { SuitsApplication } from '@/api/suits.api'
import { planName } from '@/components/Adhesion/plans'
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
  SearchField,
  Skeletons,
  StatCard,
  cx,
} from '@/components/Lv/ui'
import { frenchDate, frenchDateTime } from '@/components/Space/format'
import MessageThread from '@/components/Space/MessageThread'
import MyEvents from '@/components/Space/MyEvents'
import { NotificationsPanel } from '@/components/Space/Notifications'
import { DateTile, StatusBadge, timeOf } from '@/components/Space/parts'

import AgendaSection from './AgendaSection'
import ArticlesSection from './ArticlesSection'
import BillingSection from './BillingSection'
import { ProSection, hrefFor } from './cabinetNav'
import ClientsSection from './ClientsSection'
import DocumentSlot from './DocumentSlot'
import PlansSection from './PlansSection'
import { ProfileForm } from './profileMapping'
import StatsSection from './StatsSection'

type Props = {
  section: Exclude<ProSection, 'home'>
  account: ProAccount
  form: ProfileForm
  appointments: Appointment[]
  appointmentsLoading: boolean
  messages: ProfessionalInboxMessage[]
  space: AccountSpace | null
  /** The cabinet's Suits study meeting, when it has booked one. */
  suits?: SuitsApplication | null
  /** Reload the account after a document was sent. */
  onDocumentUploaded: () => void | Promise<void>
  /** Open one consultation in the shared panel (notes, summary, payment). */
  onOpenConsultation: (appointmentId: string) => void
  /** Changes when a Suits meeting was booked from the side column. */
  suitsVersion?: number
  /** Reload the inbox after an in-app reply. */
  onMessagesChanged?: () => void | Promise<void>
}

const TITLES: Record<Exclude<ProSection, 'home'>, [string, string]> = {
  dashboard: ['Tableau de bord', 'Votre cabinet en un coup d’œil.'],
  notifications: [
    'Notifications',
    'Réservations, messages, décisions de l’équipe : tout ce qui s’est passé sur votre cabinet.',
  ],
  messages: [
    'Messages',
    'Les prises de contact reçues depuis votre fiche Annuaire — répondez ici, dans Qanoune.',
  ],
  agenda: [
    'Rendez-vous',
    'Consultations clients et rendez-vous Suits : lien Meet, notes et compte rendu au même endroit.',
  ],
  events: [
    'Événements',
    'Les webinaires et workshops auxquels vous êtes inscrit, avec leur lien Google Meet.',
  ],
  clients: [
    'Mes clients',
    'Les personnes que vous avez consultées, avec leurs coordonnées et leur historique.',
  ],
  documents: [
    'Documents',
    'Envoyez et suivez les pièces nécessaires à la validation de votre profil.',
  ],
  billing: [
    'Abonnement et paiements',
    'Votre abonnement Qanoune, ce que vous nous avez réglé et vos reçus.',
  ],
  articles: [
    'Articles et publications',
    'Partagez votre expertise : vos articles sont relus par l’équipe puis publiés dans les Guides.',
  ],
  statistics: [
    'Statistiques',
    'Mesurez la visibilité de votre profil avec des données réelles.',
  ],
  plans: [
    'Plans d’adhésion',
    'Comparez les plans Qanoune et voyez celui dont vous bénéficiez.',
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

const clientName = (appointment: Appointment): string =>
  [appointment.clientAccount?.firstName, appointment.clientAccount?.lastName]
    .filter(Boolean)
    .join(' ') || 'Client Qanoune'

/** The cabinet's photo when it has one, its initials otherwise. */
const PublicPhoto = ({ name, src }: { name: string; src?: string | null }) => {
  const [broken, setBroken] = useState(false)
  return src && !broken ? (
    <img
      src={src}
      alt={`Photo de ${name}`}
      className='size-14 rounded-full object-cover ring-2 ring-gold/40'
      onError={() => setBroken(true)}
    />
  ) : (
    <Avatar size='lg' name={name} />
  )
}

const Todo = ({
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

const AppointmentRow = ({
  appointment,
  onOpen,
}: {
  appointment: Appointment
  onOpen: (appointmentId: string) => void
}) => (
  <article className='flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'>
    <DateTile iso={appointment.startAt} timezone={appointment.timezone} />
    <div className='min-w-[11rem] flex-1 basis-44'>
      <h3 className='truncate text-sm font-semibold text-primary-deep'>
        {appointment.consultationType?.name || 'Consultation Qanoune'}
      </h3>
      <p className='truncate text-sm text-muted-foreground'>
        {timeOf(appointment.startAt, appointment.timezone)} ·{' '}
        {clientName(appointment)}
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
    <StatusBadge status={appointment.status} />
    <Button size='sm' variant='outline' onClick={() => onOpen(appointment.id)}>
      Détails
    </Button>
  </article>
)

const DashboardSection = ({
  section,
  account,
  form,
  appointments,
  appointmentsLoading,
  messages,
  space,
  suits = null,
  onDocumentUploaded,
  onOpenConsultation,
  suitsVersion,
  onMessagesChanged,
}: Props) => {
  const [title, subtitle] = TITLES[section]
  const [messageSearch, setMessageSearch] = useState('')
  const [replyingId, setReplyingId] = useState('')
  const [replyError, setReplyError] = useState('')
  const active = usableSubscription(account.planSubscriptions)
  const confirmed = appointments.filter((item) => item.status === 'confirmed')
  const coming = confirmed
    .filter((item) => new Date(item.endAt).getTime() >= Date.now())
    .sort(
      (left, right) =>
        new Date(left.startAt).getTime() - new Date(right.startAt).getTime(),
    )
  // Over, but never closed: the cabinet still has notes to write or to confirm.
  const toClose = confirmed.filter(
    (item) => new Date(item.endAt).getTime() < Date.now(),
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

  const shownMessages = useMemo(() => {
    const needle = messageSearch.trim().toLowerCase()
    return messages.filter(
      (message) =>
        !needle ||
        `${message.senderFirstName} ${message.senderLastName} ${message.subject} ${message.body} ${message.reference}`
          .toLowerCase()
          .includes(needle),
    )
  }, [messages, messageSearch])

  const planBadge = (
    <span className='whitespace-nowrap rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium text-primary-foreground'>
      {trial ? 'Essai 3 mois' : 'Plan'} ·{' '}
      {active?.plan
        ? planName(active.plan.name, active.plan.displayName)
        : 'Aucun plan actif'}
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
              Votre fiche est dans l’Annuaire, sans le badge « Vérifié » : il
              s’affichera dès que l’équipe Qanoune aura contrôlé vos documents
              et validé votre compte.
              {missingDocuments.length > 0 &&
                ` Il manque : ${missingDocuments.join(' et ')}.`}{' '}
              <Link href={hrefFor('documents')}>
                <a className='font-medium underline'>Voir mes documents</a>
              </Link>
            </Notice>
          )}
          {toClose.length > 0 && (
            <Notice tone='info'>
              {toClose.length} consultation{toClose.length > 1 ? 's' : ''}{' '}
              terminée{toClose.length > 1 ? 's' : ''} à clôturer : ajoutez vos
              notes et le compte rendu pour votre client.{' '}
              <Link href={hrefFor('agenda')}>
                <a className='font-medium underline'>Ouvrir l’agenda</a>
              </Link>
            </Notice>
          )}

          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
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
              icon={<LuTrendingUp />}
              value={form.visitCount}
              label='Visites de la fiche'
              hint={`${form.phoneClickCount} clic(s) téléphone`}
            />
          </div>

          <div className='mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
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
                      onOpen={onOpenConsultation}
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
                  {active?.plan
                    ? planName(active.plan.name, active.plan.displayName)
                    : 'Aucun plan actif'}
                </p>
                <p className='mt-1 text-sm text-muted-foreground'>
                  {active?.expireAt
                    ? `Valable jusqu’au ${frenchDate(active.expireAt)}`
                    : 'Choisissez une formule pour apparaître dans l’Annuaire.'}
                </p>
              </Card>
              <Card title='Raccourcis'>
                <div className='flex flex-wrap gap-2'>
                  <ButtonLink href={hrefFor('clients')} variant='outline'>
                    Mes clients
                  </ButtonLink>
                  <ButtonLink href={hrefFor('articles')} variant='outline'>
                    Écrire un article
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
        <>
          <ul className='mb-6 space-y-3'>
            <Todo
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
                : 'Complétez vos informations et vos documents pour obtenir le badge « Vérifié ».'}
            </Todo>
            {missingDocuments.length > 0 && (
              <Todo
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
              </Todo>
            )}
            {toClose.length > 0 && (
              <Todo
                icon={<LuClock3 />}
                tone='warn'
                title={`${toClose.length} consultation${toClose.length > 1 ? 's' : ''} à clôturer`}
              >
                <Link href={hrefFor('agenda')}>
                  <a className='font-medium text-primary hover:underline'>
                    Ajouter vos notes et le compte rendu
                  </a>
                </Link>
              </Todo>
            )}
            {trial && daysLeft !== null && (
              <Todo
                icon={<LuClock3 />}
                title={`${daysLeft} jours d’essai restants`}
              >
                L’accès au tableau de bord suit le statut réel de votre
                abonnement.
              </Todo>
            )}
          </ul>
          <NotificationsPanel />
        </>
      )}

      {section === 'events' && <MyEvents />}

      {section === 'messages' && (
        <>
          {messages.length > 0 && (
            <div className='mb-4 max-w-xl'>
              <SearchField
                value={messageSearch}
                onChange={setMessageSearch}
                placeholder='Expéditeur, sujet ou référence'
              />
            </div>
          )}
          {shownMessages.length ? (
            <Card
              title='Boîte de réception'
              action={<Badge tone='info'>{shownMessages.length}</Badge>}
            >
              <ul className='divide-y divide-border'>
                {shownMessages.map((message) => {
                  const sender = [
                    message.senderFirstName,
                    message.senderLastName,
                  ]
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
                        <h3 className='text-sm font-medium'>
                          {message.subject}
                        </h3>
                        <p className='mt-1 whitespace-pre-line text-sm text-muted-foreground'>
                          {message.body}
                        </p>
                        <p className='mt-1 text-xs text-muted-foreground'>
                          {[message.senderCity, message.senderCountry]
                            .filter(Boolean)
                            .join(', ')}
                          {message.senderPhone
                            ? ` · ${message.senderPhone}`
                            : ''}
                        </p>
                        <p className='mt-1 text-xs text-muted-foreground'>
                          {message.reference}
                        </p>
                        <MessageThread
                          replies={message.replies ?? []}
                          selfRole='professional'
                          sending={replyingId === message.id}
                          error={
                            replyError && replyingId === message.id
                              ? replyError
                              : ''
                          }
                          onSend={async (body) => {
                            setReplyingId(message.id)
                            setReplyError('')
                            try {
                              await BookingAPI.replyToProfessionalMessage(
                                message.id,
                                body,
                              )
                              await onMessagesChanged?.()
                            } catch (cause) {
                              setReplyError(
                                cause instanceof Error
                                  ? cause.message
                                  : 'Envoi impossible.',
                              )
                              throw cause
                            } finally {
                              setReplyingId('')
                            }
                          }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
          ) : (
            <EmptyState
              icon={<LuMessageSquare />}
              title={
                messages.length ? 'Aucun résultat' : 'Aucun nouveau message'
              }
            >
              {messages.length
                ? 'Aucun message ne correspond à cette recherche.'
                : 'Les demandes envoyées depuis votre fiche apparaîtront ici dès leur réception.'}
            </EmptyState>
          )}
        </>
      )}

      {section === 'agenda' && (
        <AgendaSection
          appointments={appointments}
          suits={suits}
          loading={appointmentsLoading}
          onOpen={onOpenConsultation}
        />
      )}

      {section === 'clients' && (
        <ClientsSection
          appointments={appointments}
          onOpenConsultation={onOpenConsultation}
        />
      )}

      {section === 'documents' && (
        <>
          <Notice tone='warn'>
            Chaque nouveau document est vérifié par l’équipe Qanoune. Pendant la
            vérification, votre fiche reste dans l’Annuaire ; le badge « Vérifié
            » apparaît une fois les documents validés.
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

      {section === 'billing' && <BillingSection space={space} trial={trial} />}

      {section === 'articles' && <ArticlesSection />}

      {section === 'statistics' && (
        <StatsSection
          visits={form.visitCount}
          phoneClicks={form.phoneClickCount}
          appointments={appointments}
          messages={messages}
        />
      )}

      {section === 'plans' && (
        <PlansSection
          key={suitsVersion}
          current={active?.plan?.name ?? null}
          profession={form.profession}
        />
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
        <div className='mb-6 grid items-center gap-6 overflow-hidden rounded-[10px] bg-[#2a0ac3] p-6 text-white md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
          <img
            src='/img/espace-pro/site-illustration.png'
            alt=''
            width={657}
            height={547}
            className='mx-auto h-auto max-h-72 w-auto'
          />
          <div>
            <p className='text-3xl leading-snug md:text-4xl'>
              Créez un <strong className='font-bold'>site internet</strong>{' '}
              professionnel
            </p>
            <ButtonLink href={hrefFor('plans')} variant='gold' className='mt-5'>
              Découvrez nos offres <LuArrowRight />
            </ButtonLink>
          </div>
        </div>
      )}

      {section === 'site' && (
        <Card>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
              <PublicPhoto
                name={`${form.firstName} ${form.lastName}`.trim() || '?'}
                src={(account as unknown as { avatar?: string | null }).avatar}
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
          {!account.isConfirmed ? (
            <div className='mt-4'>
              <Notice tone='warn'>
                Votre fiche est visible dans l’Annuaire. Le badge « Vérifié »
                viendra avec la validation de vos documents par l’équipe
                Qanoune.
              </Notice>
            </div>
          ) : (
            // The real public page, so what is previewed is what visitors get.
            <iframe
              title='Aperçu de ma fiche dans l’Annuaire'
              src={`/annuaire/${account.id}`}
              loading='lazy'
              className='mt-5 h-[640px] w-full rounded-xl border border-border bg-white'
            />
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
