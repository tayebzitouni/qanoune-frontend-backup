import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuBell,
  LuCalendar,
  LuCheckCircle,
  LuCreditCard,
  LuHistory,
  LuRefreshCw,
  LuShieldCheck,
  LuSparkles,
  LuUser,
  LuVideo,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import BookingAPI, { BookingError } from '@/api/booking.api'
import { Product } from '@/api/models/product'
import SpaceAPI, { AccountSpace, SpaceAppointment } from '@/api/space.api'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import {
  GATEWAY_LABELS,
  frenchDate,
  frenchDateTime,
  money,
  moneyTotals,
  statusLabel,
} from '@/components/Space/format'
import Layout from '@/Layouts/Layout'

type Props = { plans: Product[]; orientation: Product | null }

type Tab = 'appointments' | 'payments' | 'subscriptions'

const TABS: [Tab, string][] = [
  ['appointments', 'Rendez-vous'],
  ['payments', 'Paiements'],
  ['subscriptions', 'Abonnements'],
]

const ACTIVE_BOOKING = ['confirmed', 'pending_payment']

/**
 * Mon espace — the client's own account.
 *
 * Everything here comes from one back-end reading (`/space/mine`), the same
 * the admin dashboard has of this person: the subscription and its credits,
 * every booking, every payment. The credit count is computed server-side by
 * the rule booking itself spends, so the page never shows a figure that
 * booking would then contradict.
 */
const Page = ({ plans, orientation }: Props) => {
  const router = useRouter()
  const { session, loading } = useSession()
  const [space, setSpace] = useState<AccountSpace | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [changing, setChanging] = useState('')
  const [cancelling, setCancelling] = useState('')
  const [tab, setTab] = useState<Tab>('appointments')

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

  const upcomingList = useMemo(
    () =>
      (space?.appointments ?? []).filter(
        (item) =>
          item.side === 'client' &&
          ACTIVE_BOOKING.includes(item.status) &&
          new Date(item.endAt).getTime() > Date.now(),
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
    if (upcomingList.length) {
      items.push(
        `${upcomingList.length} rendez-vous à venir. Prochain : ${frenchDateTime(upcomingList[upcomingList.length - 1].startAt)}.`,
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
  const activePlanId = space?.subscription?.planName

  return (
    <>
      <Head>
        <title>Mon espace | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <main className='cs_page'>
        <header className='cs_hero'>
          <div className='cs_wrap'>
            <p>ESPACE CLIENT</p>
            <h1>Bonjour {account?.firstName || session?.firstName || ''}</h1>
            <span>
              {account
                ? `Membre depuis le ${frenchDate(account.memberSince)} · retrouvez ici votre abonnement, vos rendez-vous et vos paiements.`
                : 'Suivez votre abonnement et vos consultations sans perdre le fil.'}
            </span>
          </div>
        </header>
        <div className='cs_wrap cs_content'>
          {error && (
            <div className='cs_alert' role='alert'>
              {error}
            </div>
          )}
          {notice && (
            <div className='cs_alert is_success' role='status'>
              {notice}
            </div>
          )}
          {!space && !error && <p>Chargement de votre espace…</p>}
          {space && account && (
            <>
              <section className='cs_overview'>
                <article className='cs_credit_card'>
                  <div className='cs_credit_top'>
                    <span>
                      <LuSparkles />
                    </span>
                    <small>CRÉDIT CONSULTATIONS</small>
                  </div>
                  <div className='cs_credit_value'>
                    <strong>{space.allowance.remaining}</strong>
                    <span>sur {space.allowance.total} disponibles</span>
                  </div>
                  <div
                    className='cs_progress'
                    aria-label={`${consumption} % utilisé`}
                  >
                    <span style={{ width: `${consumption}%` }} />
                  </div>
                  <p>
                    {space.allowance.total
                      ? `${space.allowance.used} consultation${space.allowance.used > 1 ? 's' : ''} utilisée${space.allowance.used > 1 ? 's' : ''} sur votre période actuelle.`
                      : space.subscription
                        ? 'Votre formule ne comprend pas de consultations incluses.'
                        : 'Activez un abonnement pour réserver vos consultations.'}
                  </p>
                  <Link href='/reservation?offer=subscription'>
                    <a className='cs_primary_action'>
                      Réserver une consultation <LuArrowRight />
                    </a>
                  </Link>
                </article>

                <div className='cs_overview_side'>
                  <article className='cs_summary_card'>
                    <span className='cs_summary_icon'>
                      <LuCreditCard />
                    </span>
                    <div>
                      <small>ABONNEMENT ACTUEL</small>
                      <h2>
                        {space.subscription?.planDisplayName ||
                          'Aucun abonnement'}
                      </h2>
                      <p>
                        {space.subscription?.expireAt
                          ? `Du ${frenchDate(space.subscription.startAt)} au ${frenchDate(space.subscription.expireAt)}`
                          : 'Choisissez une offre pour activer vos avantages.'}
                      </p>
                    </div>
                    <a href='#plans'>Gérer mon offre</a>
                  </article>
                  <article className='cs_summary_card is_orientation'>
                    <span className='cs_summary_icon'>
                      <LuShieldCheck />
                    </span>
                    <div>
                      <small>E-ORIENTATION</small>
                      <h2>
                        {space.orientationUnlocked
                          ? 'Accès débloqué'
                          : 'Accès verrouillé'}
                      </h2>
                      <p>
                        {space.orientationUnlocked
                          ? 'Vos recommandations professionnelles sont disponibles.'
                          : orientation
                            ? `Débloquez la mise en relation pour ${orientation.price} €${orientation.priceDzd ? ` / ${orientation.priceDzd} DZD` : ''}.`
                            : 'Débloquez la mise en relation avec un professionnel.'}
                      </p>
                    </div>
                    <Link href='/annuaire#e-orientation'>
                      <a>
                        {space.orientationUnlocked ? 'Ouvrir' : 'Découvrir'}
                      </a>
                    </Link>
                  </article>
                </div>
              </section>

              <section className='cs_quick_stats'>
                <article>
                  <LuCalendar />
                  <div>
                    <strong>{upcomingList.length}</strong>
                    <span>à venir</span>
                  </div>
                </article>
                <article>
                  <LuCheckCircle />
                  <div>
                    <strong>{space.summary.completed}</strong>
                    <span>terminées</span>
                  </div>
                </article>
                <article>
                  <LuCreditCard />
                  <div>
                    <strong>{moneyTotals(space.summary.totalPaid)}</strong>
                    <span>total réglé</span>
                  </div>
                </article>
                <article>
                  <LuBell />
                  <div>
                    <strong>{notifications.length}</strong>
                    <span>informations</span>
                  </div>
                </article>
              </section>

              <section className='cs_panel cs_appointments_panel cs_history_panel'>
                <div className='cs_panel_heading'>
                  <div>
                    <p>HISTORIQUE</p>
                    <h2>
                      <LuHistory /> Mon activité
                    </h2>
                  </div>
                </div>
                <div className='cs_tabs' role='tablist'>
                  {TABS.map(([value, label]) => (
                    <button
                      type='button'
                      role='tab'
                      aria-selected={tab === value}
                      className={tab === value ? 'is_active' : ''}
                      key={value}
                      onClick={() => setTab(value)}
                    >
                      {label} <span>{space[value].length}</span>
                    </button>
                  ))}
                </div>

                {tab === 'appointments' &&
                  (space.appointments.length ? (
                    <div className='cs_appointments cs_history_list'>
                      {space.appointments.map((appointment) => {
                        const cancellable =
                          appointment.side === 'client' &&
                          ACTIVE_BOOKING.includes(appointment.status) &&
                          new Date(appointment.endAt).getTime() > Date.now()
                        return (
                          <article key={appointment.id}>
                            <time dateTime={appointment.startAt}>
                              <strong>
                                {new Date(
                                  appointment.startAt,
                                ).toLocaleDateString('fr-FR', {
                                  day: '2-digit',
                                })}
                              </strong>
                              <span>
                                {new Date(
                                  appointment.startAt,
                                ).toLocaleDateString('fr-FR', {
                                  month: 'short',
                                  year: '2-digit',
                                })}
                              </span>
                            </time>
                            <div>
                              <h3>
                                {appointment.consultationType ||
                                  'Consultation Qanoune'}
                              </h3>
                              <p>
                                {new Date(
                                  appointment.startAt,
                                ).toLocaleTimeString('fr-FR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}{' '}
                                ·{' '}
                                {appointment.side === 'client'
                                  ? `avec ${appointment.counterpart}`
                                  : `client : ${appointment.counterpart}`}
                                {appointment.subject
                                  ? ` · ${appointment.subject}`
                                  : ''}
                              </p>
                              <p className='cs_history_meta'>
                                {appointment.priceAmount
                                  ? money(
                                      appointment.priceAmount,
                                      appointment.currency,
                                    )
                                  : 'Incluse dans votre abonnement'}
                              </p>
                              {appointment.meetLink &&
                                appointment.status === 'confirmed' && (
                                  <a
                                    className='cs_join'
                                    href={appointment.meetLink}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                  >
                                    <LuVideo /> Rejoindre la visio
                                  </a>
                                )}
                            </div>
                            <div className='cs_history_side'>
                              <span
                                className={`cs_status is_${appointment.status}`}
                              >
                                {statusLabel(appointment.status)}
                              </span>
                              {cancellable && (
                                <button
                                  type='button'
                                  className='cs_link_button'
                                  disabled={cancelling === appointment.id}
                                  onClick={() => cancelBooking(appointment)}
                                >
                                  {cancelling === appointment.id
                                    ? 'Annulation…'
                                    : 'Annuler'}
                                </button>
                              )}
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  ) : (
                    <div className='cs_empty_appointments'>
                      <LuCalendar />
                      <p>Vos réservations apparaîtront ici.</p>
                    </div>
                  ))}

                {tab === 'payments' &&
                  (space.payments.length ? (
                    <div className='cs_ledger'>
                      {space.payments.map((payment) => (
                        <article key={payment.id}>
                          <div>
                            <strong>{payment.label}</strong>
                            <p>
                              {frenchDateTime(
                                payment.paidAt || payment.createdAt,
                              )}{' '}
                              ·{' '}
                              {GATEWAY_LABELS[payment.gateway] ??
                                payment.gateway}{' '}
                              · réf. {payment.orderReference}
                            </p>
                          </div>
                          <span className={`cs_status is_${payment.status}`}>
                            {statusLabel(payment.status)}
                          </span>
                          <b>{money(payment.amount, payment.currency)}</b>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className='cs_empty_appointments'>
                      <LuCreditCard />
                      <p>Aucun paiement pour le moment.</p>
                    </div>
                  ))}

                {tab === 'subscriptions' &&
                  (space.subscriptions.length ? (
                    <div className='cs_ledger'>
                      {space.subscriptions.map((item) => (
                        <article key={item.id}>
                          <div>
                            <strong>
                              {item.planDisplayName || item.planName}
                            </strong>
                            <p>
                              {frenchDate(item.startAt)} →{' '}
                              {frenchDate(item.expireAt)}
                              {item.isRecurring ? ' · renouvelable' : ''}
                            </p>
                          </div>
                          <span className={`cs_status is_${item.status}`}>
                            {statusLabel(item.status)}
                          </span>
                          <b>{money(item.amount, item.currency)}</b>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className='cs_empty_appointments'>
                      <LuSparkles />
                      <p>Vous n’avez pas encore d’abonnement.</p>
                    </div>
                  ))}
              </section>

              <div className='cs_dashboard_grid'>
                <section className='cs_panel cs_account_panel'>
                  <div className='cs_panel_title'>
                    <LuUser />
                    <div>
                      <h2>Mes informations</h2>
                      <p>Les données rattachées à votre compte Qanoune.</p>
                    </div>
                  </div>
                  <dl className='cs_details'>
                    <div>
                      <dt>Nom</dt>
                      <dd>
                        {`${account.firstName} ${account.lastName}`.trim() ||
                          'Non renseigné'}
                      </dd>
                    </div>
                    <div>
                      <dt>E-mail</dt>
                      <dd>{account.email || 'Non renseigné'}</dd>
                    </div>
                    <div>
                      <dt>Téléphone</dt>
                      <dd>{account.phone || 'Non renseigné'}</dd>
                    </div>
                    <div>
                      <dt>Localisation</dt>
                      <dd>
                        {[account.city, account.country]
                          .filter(Boolean)
                          .join(', ') || 'Non renseignée'}
                      </dd>
                    </div>
                    <div>
                      <dt>Membre depuis</dt>
                      <dd>{frenchDate(account.memberSince)}</dd>
                    </div>
                    <div>
                      <dt>Compte</dt>
                      <dd>{account.isActivated ? 'Actif' : 'Désactivé'}</dd>
                    </div>
                  </dl>
                </section>
                <section className='cs_panel cs_notifications'>
                  <div className='cs_panel_title'>
                    <LuBell />
                    <div>
                      <h2>Notifications</h2>
                      <p>Vos accès et prochains événements.</p>
                    </div>
                  </div>
                  <ul>
                    {notifications.map((notification) => (
                      <li key={notification}>{notification}</li>
                    ))}
                  </ul>
                </section>
              </div>
              <section className='cs_plans' id='plans'>
                <h2>Changer ou renouveler mon plan</h2>
                <div className='cs_plan_grid'>
                  {plans.map((plan) => {
                    const current = activePlanId === plan.slug
                    return (
                      <article
                        key={plan.id}
                        className={current ? 'is_current' : ''}
                      >
                        <h3>{plan.displayName}</h3>
                        <p>{plan.description || plan.subtitle}</p>
                        <strong>{plan.price} €</strong>
                        <button
                          type='button'
                          className='qa_btn is_primary is_full'
                          onClick={() => changePlan(plan.id)}
                          disabled={Boolean(changing)}
                        >
                          <LuRefreshCw />{' '}
                          {changing === plan.id
                            ? 'Redirection…'
                            : current
                              ? 'Renouveler'
                              : 'Choisir ce plan'}
                        </button>
                      </article>
                    )
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </>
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

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
