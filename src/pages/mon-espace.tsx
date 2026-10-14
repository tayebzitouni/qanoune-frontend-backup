import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useEffect, useMemo, useState } from 'react'
import {
  LuBell,
  LuArrowRight,
  LuCalendar,
  LuCheckCircle,
  LuCreditCard,
  LuRefreshCw,
  LuShieldCheck,
  LuSparkles,
  LuUser,
} from 'react-icons/lu'

import api from '@/api'
import AccountAPI from '@/api/account.api'
import BookingAPI from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { ProAccount } from '@/api/models/proAccount'
import { Product } from '@/api/models/product'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

type Props = { plans: Product[] }

const Page = ({ plans }: Props) => {
  const router = useRouter()
  const { session, loading } = useSession()
  const [account, setAccount] = useState<ProAccount | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [error, setError] = useState('')
  const [changing, setChanging] = useState('')

  useEffect(() => {
    if (!loading && !session) router.replace(signInHref('/mon-espace'))
    if (!loading && session && session.accountType.toUpperCase() !== 'CLIENT') {
      router.replace('/espace-pro')
    }
  }, [loading, router, session])

  useEffect(() => {
    if (!session || session.accountType.toUpperCase() !== 'CLIENT') return
    Promise.all([AccountAPI.getMine(), BookingAPI.mine()])
      .then(([nextAccount, nextAppointments]) => {
        setAccount(nextAccount)
        setAppointments(nextAppointments)
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : 'Chargement impossible',
        ),
      )
  }, [session])

  const successful = useMemo(
    () =>
      (account?.planSubscriptions || []).filter(
        (item) =>
          item.status === 'succeed' &&
          !item.canceledAt &&
          (!item.expireAt || new Date(item.expireAt).getTime() >= Date.now()),
      ),
    [account],
  )
  const active = successful
    .filter((item) => item.plan?.name?.startsWith('abonnement-'))
    .sort((a, b) => `${b.startAt || ''}`.localeCompare(`${a.startAt || ''}`))[0]
  const orientationUnlocked = successful.some((item) =>
    item.plan?.name?.includes('orientation'),
  )
  const activeSince = active?.startAt ? new Date(active.startAt).getTime() : 0
  const used = appointments.filter(
    (item) =>
      (item.status === 'confirmed' || item.status === 'completed') &&
      !item.professionalAccount &&
      new Date(item.startAt).getTime() >= activeSince,
  ).length
  const allowance = active?.plan?.name === 'abonnement-particulier' ? 10 : 0
  const remaining = Math.max(allowance - used, 0)
  const upcoming = appointments.filter(
    (item) =>
      new Date(item.endAt).getTime() > Date.now() &&
      item.status === 'confirmed',
  ).length
  const completed = appointments.filter(
    (item) => item.status === 'completed',
  ).length
  const consumption = allowance
    ? Math.min(100, Math.round((used / allowance) * 100))
    : 0
  const recentAppointments = [...appointments]
    .sort(
      (left, right) =>
        new Date(right.startAt).getTime() - new Date(left.startAt).getTime(),
    )
    .slice(0, 3)
  const address =
    account?.addresses?.find((item) => item.priority) || account?.addresses?.[0]
  const phone = account?.coordinates?.find(
    (item) => item.type === 'phone_number',
  )?.content
  const notifications = [
    !active
      ? 'Aucun abonnement actif. Choisissez un plan pour activer vos avantages.'
      : null,
    active?.expireAt
      ? `Votre abonnement est actif jusqu’au ${new Date(
          active.expireAt,
        ).toLocaleDateString('fr-FR')}.`
      : null,
    upcoming
      ? `${upcoming} rendez-vous confirmé${upcoming > 1 ? 's' : ''} à venir.`
      : null,
    orientationUnlocked
      ? 'E-Orientation est débloquée : vos profils recommandés sont accessibles.'
      : 'E-Orientation reste verrouillée jusqu’au paiement de 15 € / 2 000 DA.',
  ].filter(Boolean) as string[]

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
              Suivez votre abonnement et vos consultations sans perdre le fil.
            </span>
          </div>
        </header>
        <div className='cs_wrap cs_content'>
          {error && <div className='cs_alert'>{error}</div>}
          {!account && !error && <p>Chargement de votre espace…</p>}
          {account && (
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
                    <strong>{remaining}</strong>
                    <span>sur {allowance || 0} disponibles</span>
                  </div>
                  <div
                    className='cs_progress'
                    aria-label={`${consumption} % utilisé`}
                  >
                    <span style={{ width: `${consumption}%` }} />
                  </div>
                  <p>
                    {active
                      ? `${used} consultation${used > 1 ? 's' : ''} utilisée${used > 1 ? 's' : ''} sur votre période actuelle.`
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
                      <h2>{active?.plan?.displayName || 'Aucun abonnement'}</h2>
                      <p>
                        {active?.expireAt
                          ? `Actif jusqu’au ${new Date(active.expireAt).toLocaleDateString('fr-FR')}`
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
                        {orientationUnlocked
                          ? 'Accès débloqué'
                          : 'Accès verrouillé'}
                      </h2>
                      <p>
                        {orientationUnlocked
                          ? 'Vos recommandations professionnelles sont disponibles.'
                          : 'Débloquez la mise en relation pour 15 € / 2 000 DZD.'}
                      </p>
                    </div>
                    <Link href='/annuaire#e-orientation'>
                      <a>{orientationUnlocked ? 'Ouvrir' : 'Découvrir'}</a>
                    </Link>
                  </article>
                </div>
              </section>

              <section className='cs_quick_stats'>
                <article>
                  <LuCalendar />
                  <div>
                    <strong>{upcoming}</strong>
                    <span>à venir</span>
                  </div>
                </article>
                <article>
                  <LuCheckCircle />
                  <div>
                    <strong>{completed}</strong>
                    <span>terminées</span>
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

              <section className='cs_panel cs_appointments_panel'>
                <div className='cs_panel_heading'>
                  <div>
                    <p>AGENDA</p>
                    <h2>Mes rendez-vous</h2>
                  </div>
                  <Link href='/mes-rendez-vous'>
                    <a>
                      Tout voir <LuArrowRight />
                    </a>
                  </Link>
                </div>
                {recentAppointments.length ? (
                  <div className='cs_appointments'>
                    {recentAppointments.map((appointment) => (
                      <article key={appointment.id}>
                        <time dateTime={appointment.startAt}>
                          <strong>
                            {new Date(appointment.startAt).toLocaleDateString(
                              'fr-FR',
                              { day: '2-digit' },
                            )}
                          </strong>
                          <span>
                            {new Date(appointment.startAt).toLocaleDateString(
                              'fr-FR',
                              { month: 'short' },
                            )}
                          </span>
                        </time>
                        <div>
                          <h3>
                            {appointment.consultationType?.name ||
                              'Consultation Qanoune'}
                          </h3>
                          <p>
                            {new Date(appointment.startAt).toLocaleTimeString(
                              'fr-FR',
                              { hour: '2-digit', minute: '2-digit' },
                            )}
                          </p>
                        </div>
                        <span className={`cs_status is_${appointment.status}`}>
                          {appointment.status.replace('_', ' ')}
                        </span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className='cs_empty_appointments'>
                    <LuCalendar />
                    <p>Vos prochaines réservations apparaîtront ici.</p>
                  </div>
                )}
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
                        {`${account.firstName} ${account.lastName}`.trim()}
                      </dd>
                    </div>
                    <div>
                      <dt>Téléphone</dt>
                      <dd>{phone || 'Non renseigné'}</dd>
                    </div>
                    <div>
                      <dt>Localisation</dt>
                      <dd>
                        {[address?.city, address?.country]
                          .filter(Boolean)
                          .join(', ') || 'Non renseignée'}
                      </dd>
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
                    const current = active?.plan?.id === plan.id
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
    },
  }
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
