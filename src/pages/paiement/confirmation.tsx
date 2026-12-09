import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuAlertTriangle, LuArrowRight, LuCheck, LuClock } from 'react-icons/lu'

import AccountAPI from '@/api/account.api'
import BookingAPI from '@/api/booking.api'
import { PurchaseSummary, PurchaseView } from '@/api/models/booking'
import {
  registrationHref,
  rememberRegistration,
} from '@/components/Registration/registrationStore'
import { useSession } from '@/components/session/SessionProvider'
import Layout from '@/Layouts/Layout'

type State =
  | { kind: 'checking' }
  | { kind: 'paid'; summary: PurchaseSummary; registrationToken: string | null }
  | { kind: 'pending' }
  | { kind: 'failed'; message: string; retry: PurchaseView['retry'] }

/** The bank can confirm after the payer is already back. */
const PENDING_RETRIES = 6
const PENDING_DELAY_MS = 3000
/** How long the E-Orientation buyer sees the receipt before the results open. */
const AUTO_RETURN_MS = 4000

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

/** Wording follows the status picked on the Mollie test page (or a live refusal). */
const failureMessage = (gatewayStatus?: string | null): string => {
  if (gatewayStatus === 'canceled') {
    return 'Vous avez annulé le paiement sur la page Mollie. Aucun montant n’a été débité et votre offre n’est pas activée.'
  }
  if (gatewayStatus === 'expired') {
    return 'La session de paiement a expiré avant d’être réglée. Aucun montant n’a été débité. Relancez le paiement.'
  }
  if (gatewayStatus === 'failed') {
    return 'Le paiement a été refusé. Votre offre n’est pas activée et aucun montant n’a été débité pour cette commande.'
  }
  return 'Le paiement n’a pas abouti. Votre offre n’est pas activée. Relancez le paiement pour choisir un autre résultat.'
}

const failureTitle = (message: string): string => {
  if (message.startsWith('Vous avez annulé')) return 'Paiement annulé'
  if (message.startsWith('La session')) return 'Paiement expiré'
  if (message.startsWith('Le paiement a été refusé')) return 'Paiement refusé'
  return 'Paiement non abouti'
}

const Detail = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className='bc_row'>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

/**
 * Where a payer lands after buying a plan, a subscription or the E-Orientation —
 * the counterpart of /rendez-vous/confirmation for everything that is not a
 * consultation. Gateways send people back here with only an order reference; the
 * server decides what was bought and where to send them on, so nothing in the
 * URL can claim otherwise.
 */
const Page = () => {
  const router = useRouter()
  const { refresh } = useSession()
  const [state, setState] = useState<State>({ kind: 'checking' })
  const [retrying, setRetrying] = useState(false)
  const [retryError, setRetryError] = useState('')

  const retryPayment = async (planId: string) => {
    setRetrying(true)
    setRetryError('')
    try {
      window.location.assign(await AccountAPI.changePlan(planId))
    } catch (e) {
      setRetryError(
        (e as Error).message ||
          'Impossible de préparer un nouveau paiement. Reconnectez-vous puis réessayez.',
      )
      setRetrying(false)
    }
  }

  // Someone who has just paid for their E-Orientation is taken back to the three
  // profiles on their own; the button stays for whoever does not want to wait.
  useEffect(() => {
    if (state.kind !== 'paid' || state.summary.kind !== 'orientation') {
      return undefined
    }
    const timer = window.setTimeout(
      () => router.push(state.summary.nextPath),
      AUTO_RETURN_MS,
    )
    return () => window.clearTimeout(timer)
  }, [router, state])

  useEffect(() => {
    if (!router.isReady) return undefined

    const orderReference = router.query.orderReference as string | undefined
    if (!orderReference) {
      setState({
        kind: 'failed',
        message: 'Référence de paiement manquante.',
        retry: null,
      })
      return undefined
    }

    let stopped = false

    const run = async () => {
      try {
        for (let attempt = 0; attempt <= PENDING_RETRIES; attempt += 1) {
          // eslint-disable-next-line no-await-in-loop
          const view = await BookingAPI.getPurchase(orderReference)
          if (stopped) return

          if (view.status === 'paid' && view.summary) {
            // A payment that opened a registration comes with the key to the
            // form that finishes it: keep it, in case this page is left.
            if (view.registrationToken) {
              rememberRegistration({
                token: view.registrationToken,
                plan: view.summary.planSlug,
              })
            }
            setState({
              kind: 'paid',
              summary: view.summary,
              registrationToken: view.registrationToken ?? null,
            })
            // The account was not shown as open while the offer was unpaid: it is
            // now, so the site reads who is signed in again.
            refresh()
            return
          }
          if (view.status === 'failed') {
            setState({
              kind: 'failed',
              message: failureMessage(view.gatewayStatus),
              retry: view.retry ?? null,
            })
            return
          }
          if (attempt === PENDING_RETRIES) break
          // eslint-disable-next-line no-await-in-loop
          await sleep(PENDING_DELAY_MS)
          if (stopped) return
        }
        setState({ kind: 'pending' })
      } catch (e) {
        if (!stopped) {
          setState({
            kind: 'failed',
            message: (e as Error).message,
            retry: null,
          })
        }
      }
    }

    run()
    return () => {
      stopped = true
    }
  }, [router.isReady, router.query])

  return (
    <>
      <Head>
        <title>Paiement | Qanoune</title>
      </Head>

      <div className='bc_page'>
        <div className='bc_card'>
          {state.kind === 'checking' && (
            <p className='bc_state'>
              <FaSpinner /> &nbsp; Vérification du paiement…
            </p>
          )}

          {state.kind === 'paid' && (
            <>
              <span className='bc_badge' aria-hidden='true'>
                <LuCheck />
              </span>
              <h1>{state.summary.headline}</h1>
              <p className='bc_lead'>
                <strong>{state.summary.paidLabel}</strong> réglés.{' '}
                {state.summary.kind === 'professional-plan' &&
                state.registrationToken
                  ? 'Dernière étape : complétez le profil de votre cabinet.'
                  : 'Voici le récapitulatif de votre achat.'}
              </p>

              <dl className='bc_details'>
                <Detail label='Offre'>{state.summary.planName}</Detail>
                {state.summary.periodLabel && (
                  <Detail label='Période'>{state.summary.periodLabel}</Detail>
                )}
                {state.summary.includedConsultations !== null && (
                  <Detail label='Consultations incluses'>
                    {state.summary.includedConsultations}
                  </Detail>
                )}
                <Detail label='Renouvellement'>
                  {state.summary.isRecurring
                    ? 'Reconduit automatiquement'
                    : 'Sans renouvellement automatique'}
                </Detail>
              </dl>

              {state.summary.kind === 'orientation' && (
                <p className='bc_lead'>
                  Vos trois profils s’ouvrent dans un instant…
                </p>
              )}

              {state.summary.kind === 'client-subscription' ? (
                // No button into the space from here: the confirmation e-mail
                // is the way in (first access, or the new features for someone
                // who already had a space).
                <div className='bc_note'>
                  <span className='qa_note_avatar' aria-hidden='true'>
                    <img
                      src='/img/qanoune-avatar.png'
                      alt=''
                      width={512}
                      height={512}
                    />
                  </span>
                  <p className='mb-0'>
                    <strong>Consultez votre boîte e-mail.</strong> Un e-mail de
                    confirmation de votre abonnement vient de vous être envoyé :
                    il contient le lien pour accéder à votre espace personnel.
                  </p>
                </div>
              ) : (
                <div className='bc_actions'>
                  <Link
                    href={
                      state.registrationToken
                        ? registrationHref({
                            token: state.registrationToken,
                            plan: state.summary.planSlug,
                          })
                        : state.summary.nextPath
                    }
                  >
                    <a className='bc_btn is_primary'>
                      {state.summary.nextLabel} <LuArrowRight />
                    </a>
                  </Link>
                </div>
              )}

              {state.summary.awaitsApproval && (
                <div className='bc_note'>
                  <span className='qa_note_avatar' aria-hidden='true'>
                    <img
                      src='/img/qanoune-avatar.png'
                      alt=''
                      width={512}
                      height={512}
                    />
                  </span>
                  <p className='mb-0'>
                    <strong>À noter :</strong> votre fiche est déjà dans
                    l’annuaire. Vous pouvez compléter votre profil et vos
                    documents depuis votre espace.
                  </p>
                </div>
              )}
            </>
          )}

          {state.kind === 'pending' && (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuClock />
              </span>
              <h1>Paiement en cours de vérification</h1>
              <p className='bc_lead'>
                Votre banque n’a pas encore confirmé le paiement. Cela peut
                prendre quelques minutes : rechargez cette page dans un instant.
                Si un montant a été débité, votre achat sera activé
                automatiquement.
              </p>
              <div className='bc_actions'>
                <button
                  type='button'
                  className='bc_btn is_primary'
                  onClick={() => router.reload()}
                >
                  Vérifier à nouveau
                </button>
              </div>
            </>
          )}

          {state.kind === 'failed' && (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuAlertTriangle />
              </span>
              <h1>{failureTitle(state.message)}</h1>
              <p className='bc_lead'>{state.message}</p>
              {state.retry?.accountRemoved && (
                <p className='bc_lead'>
                  <strong>Aucun compte n’a été créé</strong> : votre inscription
                  n’a pas été enregistrée. Vous pouvez la recommencer quand vous
                  le souhaitez.
                </p>
              )}
              {retryError && <p className='bc_lead'>{retryError}</p>}
              <div className='bc_actions'>
                {state.retry?.accountRemoved && (
                  <Link href='/adhesion?plan=access-plus#inscription'>
                    <a className='bc_btn is_primary'>
                      Recommencer mon inscription
                    </a>
                  </Link>
                )}
                {state.retry?.registration && !state.retry.accountRemoved && (
                  <Link
                    href={`/paiement?plan=${
                      state.retry.planSlug === 'plan-oustad'
                        ? 'access-plus'
                        : state.retry.planSlug
                    }`}
                  >
                    <a className='bc_btn is_primary'>Réessayer le paiement</a>
                  </Link>
                )}
                {state.retry &&
                  !state.retry.registration &&
                  !state.retry.accountRemoved &&
                  state.retry.kind === 'professional-plan' && (
                    // Back to the payment page: the way to pay (a month or a year)
                    // is chosen there, and a retry must not guess it.
                    <Link
                      href={`/paiement?plan=${
                        state.retry.planSlug === 'plan-oustad'
                          ? 'access-plus'
                          : state.retry.planSlug
                      }`}
                    >
                      <a className='bc_btn is_primary'>Réessayer le paiement</a>
                    </Link>
                  )}
                {state.retry &&
                  !state.retry.registration &&
                  state.retry.kind !== 'professional-plan' && (
                    <button
                      type='button'
                      className='bc_btn is_primary'
                      disabled={retrying}
                      onClick={() => retryPayment(state.retry!.planId)}
                    >
                      {retrying ? 'Préparation…' : 'Réessayer le paiement'}
                    </button>
                  )}
                <Link
                  href={
                    state.retry?.kind === 'professional-plan'
                      ? '/adhesion'
                      : '/service'
                  }
                >
                  <a className='bc_btn is_secondary'>Choisir une autre offre</a>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
