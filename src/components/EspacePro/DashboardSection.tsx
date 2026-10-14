import Link from 'next/link'
import React from 'react'
import {
  LuArrowRight,
  LuAward,
  LuBell,
  LuBookOpen,
  LuCalendarCheck,
  LuCheckCircle,
  LuClock3,
  LuExternalLink,
  LuFileCheck2,
  LuFileText,
  LuHelpCircle,
  LuMessageSquare,
  LuMousePointerClick,
  LuShieldCheck,
  LuTrendingUp,
} from 'react-icons/lu'

import { Appointment } from '@/api/models/booking'
import { ProfessionalInboxMessage } from '@/api/booking.api'
import { ProAccount, ProAccountPlanSubscription } from '@/api/models/proAccount'

import { ProfileForm } from './profileMapping'
import { ProSection } from './Sidebar'

type Props = {
  section: Exclude<ProSection, 'home'>
  account: ProAccount
  form: ProfileForm
  appointments: Appointment[]
  appointmentsLoading: boolean
  messages: ProfessionalInboxMessage[]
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
    'Suivez les pièces nécessaires à la validation de votre profil.',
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

const frenchDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—'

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

const DashboardSection = ({
  section,
  account,
  form,
  appointments,
  appointmentsLoading,
  messages,
}: Props) => {
  const [title, subtitle] = TITLES[section]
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
                    <a href={`mailto:${message.senderEmail}`}>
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
          {appointmentsLoading ? (
            <p className='ep_data_loading'>Chargement de l’agenda…</p>
          ) : appointments.length ? (
            <div className='ep_appointments'>
              {appointments.map((appointment) => (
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
                    </p>
                  </div>
                  <span className={`ep_status is_${appointment.status}`}>
                    {appointment.status.replace('_', ' ')}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<LuCalendarCheck />} title='Aucun rendez-vous'>
              Les prochaines réservations apparaîtront automatiquement ici.
            </EmptyState>
          )}
        </section>
      )}

      {section === 'documents' && (
        <div className='ep_doc_grid'>
          <article>
            <LuFileCheck2 />
            <div>
              <h2>Pièce d’identité</h2>
              <p>
                {account.cardId ? 'Document reçu' : 'Document à transmettre'}
              </p>
            </div>
            <span className={account.cardId ? 'is_done' : ''}>
              {account.cardId ? 'Reçu' : 'Manquant'}
            </span>
          </article>
          <article>
            <LuFileText />
            <div>
              <h2>Carte professionnelle</h2>
              <p>
                {account.cardPro ? 'Document reçu' : 'Document à transmettre'}
              </p>
            </div>
            <span className={account.cardPro ? 'is_done' : ''}>
              {account.cardPro ? 'Reçu' : 'Manquant'}
            </span>
          </article>
        </div>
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
            href='/admin-dashboard/app/dashboard/resources/guides/articles'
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
              <LuCheckCircle />
              <strong>{completed.length}</strong>
              <span>consultations terminées</span>
            </article>
          </div>
          <section className='ep_chart_card' aria-label='Visibilité du cabinet'>
            <div>
              <h2>Visibilité du cabinet</h2>
              <p>Données cumulées depuis votre profil Qanoune.</p>
            </div>
            <div className='ep_bars' aria-hidden='true'>
              {[42, 58, 47, 73, 64, 86, 78, 96, 82, 100].map(
                (height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ),
              )}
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
