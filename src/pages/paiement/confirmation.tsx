import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import { LuAlertTriangle, LuArrowRight, LuCheck, LuClock } from 'react-icons/lu'

import BookingAPI from '@/api/booking.api'
import { PurchaseSummary } from '@/api/models/booking'
import Layout from '@/Layouts/Layout'

type State =
  | { kind: 'checking' }
  | { kind: 'paid'; summary: PurchaseSummary }
  | { kind: 'pending' }
  | { kind: 'failed'; message: string }

/** The bank can confirm after the payer is already back. */
const PENDING_RETRIES = 6
const PENDING_DELAY_MS = 3000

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

/**
 * Where a payer lands after buying a plan, a subscription or the E-Orientation —
 * the counterpart of /rendez-vous/confirmation for everything that is not a
 * consultation. Gateways send people back here with only an order reference; the
 * server decides what was bought and where to send them on, so nothing in the
 * URL can claim otherwise.
 */
const Page = () => {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'checking' })

  useEffect(() => {
    if (!router.isReady) return undefined

    const orderReference = router.query.orderReference as string | undefined
    if (!orderReference) {
      setState({ kind: 'failed', message: 'Référence de paiement manquante.' })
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
            setState({ kind: 'paid', summary: view.summary })
            return
          }
          if (view.status === 'failed') {
            setState({
              kind: 'failed',
              message:
                'Le paiement n’a pas abouti. Aucun montant n’a été débité pour cette commande.',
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
          setState({ kind: 'failed', message: (e as Error).message })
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
                <strong>{state.summary.paidLabel}</strong> réglés. Voici le
                récapitulatif de votre achat.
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

              <div className='bc_actions'>
                <Link href={state.summary.nextPath}>
                  <a className='bc_btn is_primary'>
                    {state.summary.nextLabel} <LuArrowRight />
                  </a>
                </Link>
              </div>

              {state.summary.awaitsApproval && (
                <div className='bc_note'>
                  <span className='bc_note_icon' aria-hidden='true'>
                    Q
                  </span>
                  <p className='mb-0'>
                    <strong>À noter :</strong> votre fiche apparaîtra dans
                    l’annuaire dès que notre équipe aura validé votre dossier.
                    Vous pouvez déjà compléter votre profil et vos documents
                    depuis votre espace.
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
              <h1>Paiement non abouti</h1>
              <p className='bc_lead'>{state.message}</p>
              <div className='bc_actions'>
                <Link href='/service'>
                  <a className='bc_btn is_primary'>Revoir les offres</a>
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
