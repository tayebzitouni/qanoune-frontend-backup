import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React, { useEffect, useMemo, useState } from 'react'
import {
  LuBell,
  LuCalendar,
  LuCheckCircle,
  LuCreditCard,
  LuGauge,
  LuRefreshCw,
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
        (item) => item.status === 'succeed' && !item.canceledAt,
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
  const address =
    account?.addresses?.find((item) => item.priority) || account?.addresses?.[0]
  const email =
    account?.coordinates?.find((item) => item.type === 'email')?.content ||
    session?.email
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
              <section className='cs_stats'>
                <article>
                  <LuGauge />
                  <strong>{remaining}</strong>
                  <span>consultations restantes</span>
                </article>
                <article>
                  <LuCalendar />
                  <strong>{upcoming}</strong>
                  <span>rendez-vous à venir</span>
                </article>
                <article>
                  <LuCreditCard />
                  <strong>{active?.plan?.displayName || 'Aucun'}</strong>
                  <span>abonnement actuel</span>
                </article>
                <article>
                  <LuCheckCircle />
                  <strong>{completed}</strong>
                  <span>consultations terminées</span>
                </article>
              </section>
              <section className='cs_panel'>
                <div>
                  <h2>Votre abonnement</h2>
                  <p>
                    {active?.expireAt
                      ? `Valable jusqu’au ${new Date(active.expireAt).toLocaleDateString('fr-FR')}.`
                      : 'Choisissez un abonnement pour activer vos avantages.'}
                  </p>
                </div>
                <Link href='/mes-rendez-vous'>
                  <a className='qa_btn is_secondary'>Voir mes rendez-vous</a>
                </Link>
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
                      <dt>E-mail</dt>
                      <dd>{email || 'Non renseigné'}</dd>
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
              <section className='cs_plans'>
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
