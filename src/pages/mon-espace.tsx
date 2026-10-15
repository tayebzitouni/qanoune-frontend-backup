import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuCalendar,
  LuCreditCard,
  LuRefreshCw,
  LuSparkles,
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

const chipTone = (status: string): string =>
  ['confirmed', 'completed', 'paid', 'succeed'].includes(status)
    ? 'is_success'
    : ['pending', 'pending_payment'].includes(status)
      ? 'is_warn'
      : [
            'cancelled',
            'canceled',
            'failed',
            'payment_failed',
            'expired',
          ].includes(status)
        ? 'is_danger'
        : ''

const DateBlock = ({ iso }: { iso: string }) => (
  <time className='cx_date' dateTime={iso}>
    <strong>
      {new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit' })}
    </strong>
    <span>{new Date(iso).toLocaleDateString('fr-FR', { month: 'short' })}</span>
  </time>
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
  const remainingPct = space?.allowance.total ? 100 - consumption : 0
  const activePlanName = space?.subscription?.planName
  const initials =
    `${(account?.firstName || session?.firstName || '?')[0]}${(account?.lastName || session?.lastName || '')[0] ?? ''}`.toUpperCase()

  return (
    <>
      <Head>
        <title>Mon espace | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>
      <main className='cx_page'>
        <header className='cx_hero'>
          <div className='cx_wrap'>
            <div>
              <p className='cx_eyebrow'>ESPACE CLIENT</p>
              <h1>Bonjour {account?.firstName || session?.firstName || ''}</h1>
              <p className='cx_sub'>
                {account
                  ? `Membre depuis le ${frenchDate(account.memberSince)}. Retrouvez ici votre abonnement, vos rendez-vous et vos paiements.`
                  : 'Suivez votre abonnement et vos consultations sans perdre le fil.'}
              </p>
            </div>
            <div className='cx_hero_actions'>
              <Link href='/reservation?offer=subscription'>
                <a className='cx_btn is_gold'>
                  Réserver une consultation <LuArrowRight />
                </a>
              </Link>
              <a href='#plans' className='cx_btn is_glass'>
                Mon offre
              </a>
            </div>
          </div>
        </header>

        <div className='cx_wrap'>
          {error && (
            <div className='cx_alert' role='alert'>
              {error}
            </div>
          )}
          {notice && (
            <div className='cx_alert is_success' role='status'>
              {notice}
            </div>
          )}
          {!space && !error && (
            <p className='cx_loading'>Chargement de votre espace…</p>
          )}

          {space && account && (
            <>
              <section className='cx_stats'>
                <article className='cx_card'>
                  <small className='cx_label'>Crédit consultations</small>
                  <div className='cx_credit'>
                    <div
                      className='cx_ring'
                      style={{ '--pct': remainingPct } as React.CSSProperties}
                    >
                      <strong>
                        {space.allowance.remaining}
                        <span>sur {space.allowance.total}</span>
                      </strong>
                    </div>
                    <div>
                      <h2>
                        {space.allowance.total
                          ? `${space.allowance.used} utilisée${space.allowance.used > 1 ? 's' : ''}`
                          : 'Pas de crédit'}
                      </h2>
                      <p>
                        {space.allowance.total
                          ? 'sur votre période actuelle'
                          : space.subscription
                            ? 'Votre formule n’inclut pas de consultations.'
                            : 'Activez un abonnement pour en bénéficier.'}
                      </p>
                    </div>
                  </div>
                </article>

                <article className='cx_card'>
                  <small className='cx_label'>Abonnement</small>
                  <h2>
                    {space.subscription?.planDisplayName || 'Aucun abonnement'}
                  </h2>
                  <p>
                    {space.subscription?.expireAt
                      ? `Du ${frenchDate(space.subscription.startAt)} au ${frenchDate(space.subscription.expireAt)}`
                      : 'Choisissez une offre pour activer vos avantages.'}
                  </p>
                  <div className='cx_card_foot'>
                    {space.subscription ? (
                      <span className='cx_chip is_success'>Actif</span>
                    ) : (
                      <span className='cx_chip is_warn'>Aucun plan</span>
                    )}{' '}
                    <a href='#plans' className='cx_link'>
                      Gérer mon offre <LuArrowRight />
                    </a>
                  </div>
                </article>

                <article className='cx_card'>
                  <small className='cx_label'>Prochain rendez-vous</small>
                  {next ? (
                    <>
                      <div className='cx_next'>
                        <DateBlock iso={next.startAt} />
                        <div>
                          <h2>{next.consultationType || 'Consultation'}</h2>
                          <p>
                            {new Date(next.startAt).toLocaleTimeString(
                              'fr-FR',
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}{' '}
                            · avec {next.counterpart}
                          </p>
                        </div>
                      </div>
                      {next.meetLink && next.status === 'confirmed' && (
                        <div className='cx_card_foot'>
                          <a
                            className='cx_btn is_primary is_full'
                            href={next.meetLink}
                            target='_blank'
                            rel='noopener noreferrer'
                          >
                            <LuVideo /> Rejoindre la visio
                          </a>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <h2>Rien de prévu</h2>
                      <p>Réservez un créneau avec un conseiller Qanoune.</p>
                      <div className='cx_card_foot'>
                        <Link href='/reservation?offer=subscription'>
                          <a className='cx_btn is_outline is_full'>
                            Réserver <LuArrowRight />
                          </a>
                        </Link>
                      </div>
                    </>
                  )}
                </article>
              </section>

              <div className='cx_grid'>
                <section className='cx_panel'>
                  <div className='cx_panel_head'>
                    <div>
                      <h2>Mon activité</h2>
                      <p>
                        {space.summary.completed} consultation
                        {space.summary.completed > 1 ? 's' : ''} terminée
                        {space.summary.completed > 1 ? 's' : ''} · total réglé{' '}
                        {moneyTotals(space.summary.totalPaid)}
                      </p>
                    </div>
                  </div>

                  <div className='cx_tabs' role='tablist'>
                    {TABS.map(([value, label]) => (
                      <button
                        type='button'
                        role='tab'
                        aria-selected={tab === value}
                        className={tab === value ? 'is_active' : ''}
                        key={value}
                        onClick={() => setTab(value)}
                      >
                        {label}
                        <span>{space[value].length}</span>
                      </button>
                    ))}
                  </div>

                  {tab === 'appointments' &&
                    (space.appointments.length ? (
                      <div className='cx_list'>
                        {space.appointments.map((appointment) => {
                          const cancellable =
                            appointment.side === 'client' &&
                            ACTIVE_BOOKING.includes(appointment.status) &&
                            new Date(appointment.endAt).getTime() > Date.now()
                          return (
                            <article className='cx_item' key={appointment.id}>
                              <DateBlock iso={appointment.startAt} />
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
                                <p>
                                  <span className='cx_amount'>
                                    {appointment.priceAmount
                                      ? money(
                                          appointment.priceAmount,
                                          appointment.currency,
                                        )
                                      : 'Incluse dans votre abonnement'}
                                  </span>
                                </p>
                              </div>
                              <div className='cx_item_side'>
                                <span
                                  className={`cx_chip ${chipTone(appointment.status)}`}
                                >
                                  {statusLabel(appointment.status)}
                                </span>
                                {appointment.meetLink &&
                                  appointment.status === 'confirmed' && (
                                    <a
                                      className='cx_link'
                                      href={appointment.meetLink}
                                      target='_blank'
                                      rel='noopener noreferrer'
                                    >
                                      <LuVideo /> Rejoindre
                                    </a>
                                  )}
                                {cancellable && (
                                  <button
                                    type='button'
                                    className='cx_link is_danger'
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
                      <div className='cx_empty'>
                        <LuCalendar />
                        <p>Vos réservations apparaîtront ici.</p>
                      </div>
                    ))}

                  {tab === 'payments' &&
                    (space.payments.length ? (
                      <div className='cx_list'>
                        {space.payments.map((payment) => (
                          <article
                            className='cx_item'
                            style={{
                              gridTemplateColumns: 'minmax(0,1fr) auto',
                            }}
                            key={payment.id}
                          >
                            <div>
                              <h3>{payment.label}</h3>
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
                            <div className='cx_item_side'>
                              <span className='cx_amount'>
                                {money(payment.amount, payment.currency)}
                              </span>
                              <span
                                className={`cx_chip ${chipTone(payment.status)}`}
                              >
                                {statusLabel(payment.status)}
                              </span>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className='cx_empty'>
                        <LuCreditCard />
                        <p>Aucun paiement pour le moment.</p>
                      </div>
                    ))}

                  {tab === 'subscriptions' &&
                    (space.subscriptions.length ? (
                      <div className='cx_list'>
                        {space.subscriptions.map((item) => (
                          <article
                            className='cx_item'
                            style={{
                              gridTemplateColumns: 'minmax(0,1fr) auto',
                            }}
                            key={item.id}
                          >
                            <div>
                              <h3>{item.planDisplayName || item.planName}</h3>
                              <p>
                                {frenchDate(item.startAt)} →{' '}
                                {frenchDate(item.expireAt)}
                                {item.isRecurring ? ' · renouvelable' : ''}
                              </p>
                            </div>
                            <div className='cx_item_side'>
                              <span className='cx_amount'>
                                {money(item.amount, item.currency)}
                              </span>
                              <span
                                className={`cx_chip ${chipTone(item.status)}`}
                              >
                                {statusLabel(item.status)}
                              </span>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className='cx_empty'>
                        <LuSparkles />
                        <p>Vous n’avez pas encore d’abonnement.</p>
                      </div>
                    ))}
                </section>

                <aside className='cx_side'>
                  <section className='cx_panel'>
                    <div className='cx_profile_head'>
                      <span className='cx_avatar'>{initials}</span>
                      <div>
                        <strong>
                          {`${account.firstName} ${account.lastName}`.trim()}
                        </strong>
                        <span>
                          {account.isActivated
                            ? 'Compte actif'
                            : 'Compte désactivé'}
                        </span>
                      </div>
                    </div>
                    <dl className='cx_facts'>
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
                    </dl>
                  </section>

                  <section className='cx_panel cx_orientation'>
                    <h2>E-Orientation</h2>
                    <p>
                      {space.orientationUnlocked
                        ? 'Accès débloqué : vos recommandations de professionnels sont disponibles.'
                        : orientation
                          ? `Débloquez la mise en relation avec un professionnel pour ${orientation.price} €${orientation.priceDzd ? ` / ${orientation.priceDzd} DZD` : ''}.`
                          : 'Débloquez la mise en relation avec un professionnel.'}
                    </p>
                    <Link href='/annuaire#e-orientation'>
                      <a className='cx_btn is_gold is_full'>
                        {space.orientationUnlocked ? 'Ouvrir' : 'Découvrir'}{' '}
                        <LuArrowRight />
                      </a>
                    </Link>
                  </section>

                  <section className='cx_panel'>
                    <h2>Notifications</h2>
                    <ul className='cx_notes'>
                      {notifications.map((notification) => (
                        <li key={notification}>{notification}</li>
                      ))}
                    </ul>
                  </section>
                </aside>
              </div>

              <section className='cx_plans' id='plans'>
                <h2>Changer ou renouveler mon plan</h2>
                <p>
                  Le paiement se fait sur la page sécurisée de notre
                  prestataire.
                </p>
                <div className='cx_plan_grid'>
                  {plans.map((plan) => {
                    const current = activePlanName === plan.slug
                    return (
                      <article
                        key={plan.id}
                        className={`cx_plan${current ? ' is_current' : ''}`}
                      >
                        <h3>
                          {plan.displayName}{' '}
                          {current && (
                            <span className='cx_chip is_primary'>
                              Votre plan
                            </span>
                          )}
                        </h3>
                        <p>{plan.description || plan.subtitle}</p>
                        <strong>{plan.price} €</strong>
                        <button
                          type='button'
                          className='cx_btn is_primary is_full'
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
