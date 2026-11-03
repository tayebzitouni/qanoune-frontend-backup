import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import {
  LuAlertTriangle,
  LuCheck,
  LuClock,
  LuFileText,
  LuVideo,
} from 'react-icons/lu'

import EventRegistrationAPI, {
  RegistrationStatusView,
} from '@/api/eventRegistration.api'
import { dayLabel, timeRangeLabel } from '@/components/Lawasis/library'
import Layout from '@/Layouts/Layout'

/*
 * Where an event registration stands, for a payer who comes back from the payment.
 *
 * The payer's return proves nothing: the registration is confirmed by the payment
 * (the gateway tells the server), so this page asks the server, keyed by the code
 * the person was given, and says what it finds. A payment the bank has not
 * confirmed yet is re-checked a few times before the person is asked to look again.
 */
type State =
  | { kind: 'checking' }
  | { kind: 'confirmed'; view: RegistrationStatusView }
  | { kind: 'pending'; view: RegistrationStatusView }
  | { kind: 'failed'; view: RegistrationStatusView }
  | { kind: 'missing'; message: string }

const RETRIES = 6
const DELAY_MS = 3000

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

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

const Page = () => {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'checking' })

  useEffect(() => {
    if (!router.isReady) return undefined
    const code = String(router.query.code ?? '').trim()
    if (!code) {
      setState({ kind: 'missing', message: 'Aucun code d’inscription.' })
      return undefined
    }

    let stopped = false
    const run = async () => {
      try {
        for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
          // eslint-disable-next-line no-await-in-loop
          const view = await EventRegistrationAPI.status(code)
          if (stopped) return
          if (['confirmed', 'attended'].includes(view.status)) {
            setState({ kind: 'confirmed', view })
            return
          }
          if (view.status === 'cancelled') {
            setState({ kind: 'failed', view })
            return
          }
          setState({ kind: 'pending', view })
          if (attempt === RETRIES) return
          // eslint-disable-next-line no-await-in-loop
          await sleep(DELAY_MS)
          if (stopped) return
        }
      } catch (error) {
        if (!stopped) {
          setState({ kind: 'missing', message: (error as Error).message })
        }
      }
    }
    run()
    return () => {
      stopped = true
    }
  }, [router.isReady, router.query.code])

  const view =
    state.kind === 'confirmed' ||
    state.kind === 'pending' ||
    state.kind === 'failed'
      ? state.view
      : null

  const when = view
    ? [
        dayLabel(view.event.startAt),
        timeRangeLabel(view.event.startAt, view.event.endAt ?? undefined),
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <>
      <Head>
        <title>Inscription | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='bc_page'>
        <div className='bc_card'>
          {state.kind === 'checking' && (
            <p className='bc_state'>
              <FaSpinner /> &nbsp; Vérification de votre inscription…
            </p>
          )}

          {state.kind === 'confirmed' && (
            <>
              <span className='bc_badge' aria-hidden='true'>
                <LuCheck />
              </span>
              <h1>Inscription confirmée</h1>
              <p className='bc_lead'>
                Vous êtes inscrit(e) à <strong>{state.view.event.title}</strong>
                . Un e-mail de confirmation vous a été envoyé.
              </p>
              <dl className='bc_details'>
                <Detail label='Événement'>{state.view.event.title}</Detail>
                {when && <Detail label='Date'>{when}</Detail>}
                <Detail label='Code d’inscription'>
                  {state.view.trackingCode}
                </Detail>
                <Detail label='Paiement'>
                  {state.view.paymentState === 'paid' && state.view.amount
                    ? `Payé — ${state.view.amount.toLocaleString('fr-FR')} ${
                        state.view.currency === 'EUR'
                          ? '€'
                          : state.view.currency
                      }`
                    : 'Gratuit'}
                </Detail>
              </dl>
              <div className='bc_actions'>
                {state.view.meetLink ? (
                  <a
                    className='bc_btn is_primary'
                    href={state.view.meetLink}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <LuVideo aria-hidden='true' /> Rejoindre sur Google Meet
                  </a>
                ) : null}
                {state.view.paymentState === 'paid' && state.view.amount ? (
                  // The receipt of the payer, by the code: a visitor with no
                  // account has no space to open it from.
                  <a
                    className='bc_btn'
                    href={EventRegistrationAPI.receiptUrl(
                      state.view.trackingCode,
                    )}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <LuFileText aria-hidden='true' /> Mon reçu
                  </a>
                ) : null}
                <Link href='/lawasis#evenements'>
                  <a
                    className={
                      state.view.meetLink ? 'bc_btn' : 'bc_btn is_primary'
                    }
                  >
                    Retour aux événements
                  </a>
                </Link>
              </div>
              <p className='bc_note'>
                {state.view.meetLink
                  ? 'Le même lien de connexion est envoyé par e-mail à tous les inscrits.'
                  : 'Le lien de connexion vous est envoyé par e-mail ; il apparaîtra ici dès qu’il est prêt.'}
              </p>
            </>
          )}

          {state.kind === 'pending' && (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuClock />
              </span>
              <h1>Paiement en cours de vérification</h1>
              <p className='bc_lead'>
                Votre banque n’a pas encore confirmé le paiement. Votre place
                est réservée pendant quelques minutes et sera confirmée dès que
                le paiement le sera : rechargez cette page dans un instant.
              </p>
              <dl className='bc_details'>
                <Detail label='Événement'>{state.view.event.title}</Detail>
                <Detail label='Code d’inscription'>
                  {state.view.trackingCode}
                </Detail>
              </dl>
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
              <h1>Inscription non confirmée</h1>
              <p className='bc_lead'>
                Le paiement a été refusé ou n’a pas abouti : votre place n’est
                pas réservée et aucun montant n’a été retenu pour cette
                inscription.
              </p>
              <dl className='bc_details'>
                <Detail label='Événement'>{state.view.event.title}</Detail>
              </dl>
              <div className='bc_actions'>
                <Link href={`/evenements/${state.view.event.id}`}>
                  <a className='bc_btn is_primary'>Réessayer l’inscription</a>
                </Link>
              </div>
            </>
          )}

          {state.kind === 'missing' && (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuAlertTriangle />
              </span>
              <h1>Inscription introuvable</h1>
              <p className='bc_lead'>{state.message}</p>
              <div className='bc_actions'>
                <Link href='/lawasis#evenements'>
                  <a className='bc_btn is_primary'>Voir les événements</a>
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
