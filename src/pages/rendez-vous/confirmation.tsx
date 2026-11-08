import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import {
  LuAlertTriangle,
  LuCalendarPlus,
  LuCheck,
  LuClock,
  LuMail,
  LuVideo,
  LuX,
} from 'react-icons/lu'

import BookingAPI from '@/api/booking.api'
import {
  BookingConfirmation,
  ConfirmationEmail,
  ConfirmationSummary,
} from '@/api/models/booking'
import Layout from '@/Layouts/Layout'

type Confirmed = {
  summary: ConfirmationSummary
  email: ConfirmationEmail
}

type State =
  | { kind: 'checking' }
  | { kind: 'confirmed'; confirmed: Confirmed | null }
  | { kind: 'pending' }
  /** Paid, and the time is still to choose: sent on to the slot picker. */
  | { kind: 'schedule'; token: string }
  | { kind: 'failed'; message: string }
  | { kind: 'expired' }

/** SATIM can call back after the payer is already here. */
const PENDING_RETRIES = 6
const PENDING_DELAY_MS = 3000

/** "lun. 3 août à 16:30" -> "Lun. 3 août à 16:30"; the rest stays as written. */
const upperFirst = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1)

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
 * The e-mail exactly as the server renders it. Sandboxed with no permissions:
 * it is HTML we built, but it is shown as a document, not run as part of the
 * page.
 */
const EmailPreview = ({
  email,
  to,
  onClose,
}: {
  email: ConfirmationEmail
  to: string | null
  onClose: () => void
}) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className='bc_modal'
      role='dialog'
      aria-modal='true'
      aria-label='E-mail de confirmation'
      onClick={onClose}
    >
      <div className='bc_modal_box' onClick={(e) => e.stopPropagation()}>
        <div className='bc_modal_head'>
          <div>
            <p>{to ? `À : ${to}` : 'E-mail de confirmation'}</p>
            <strong>{email.subject}</strong>
          </div>
          <button
            type='button'
            className='bc_modal_close'
            onClick={onClose}
            aria-label='Fermer'
          >
            <LuX />
          </button>
        </div>
        <iframe title='E-mail de confirmation' srcDoc={email.html} sandbox='' />
      </div>
    </div>
  )
}

/**
 * Where the payer lands, whether they paid or the consultation was free.
 *
 * The gateway sends them back with an `orderReference` and nothing else worth
 * trusting, so the booking is settled by asking the gateway server-side; the
 * browser's word decides nothing here. A free booking carries its cancellation
 * token instead, which is just as private.
 */
const Page = () => {
  const router = useRouter()
  const [state, setState] = useState<State>({ kind: 'checking' })
  const [showEmail, setShowEmail] = useState(false)

  const queryToken = router.query.annulation as string | undefined

  useEffect(() => {
    if (!router.isReady) return undefined

    const orderReference = router.query.orderReference as string | undefined
    const token = router.query.annulation as string | undefined
    const appointmentId = router.query.rdv as string | undefined

    if (!orderReference && !token) {
      // Nothing to look the booking up by. A bare `rdv` is a legacy link from
      // before the token travelled with it: the booking exists, its details
      // cannot be read back.
      setState(
        appointmentId
          ? { kind: 'confirmed', confirmed: null }
          : { kind: 'failed', message: 'Référence de paiement manquante.' },
      )
      return undefined
    }

    let stopped = false

    const toState = (result: BookingConfirmation): State | 'retry' => {
      if (result.status === 'confirmed' || result.status === 'completed') {
        return { kind: 'confirmed', confirmed: result.confirmation }
      }
      // Paid first, time next: the booking is not complete until a slot is
      // chosen, and the server hands back the key to the picker.
      if (result.status === 'awaiting_slot') {
        const key = result.slotToken ?? token
        return key
          ? { kind: 'schedule', token: key }
          : {
              kind: 'failed',
              message:
                'Paiement reçu, mais le lien de choix du créneau est introuvable. Utilisez le lien reçu par e-mail.',
            }
      }
      // The hold ran out while the payer was on the gateway. Distinguished
      // from a refusal because the answer is different: pick another slot,
      // rather than try another card.
      if (result.status === 'expired') return { kind: 'expired' }
      if (result.status === 'pending_payment') return 'retry'
      return {
        kind: 'failed',
        message:
          'Le paiement n’a pas abouti. Aucun montant n’a été débité pour ce rendez-vous.',
      }
    }

    const run = async () => {
      try {
        for (let attempt = 0; attempt <= PENDING_RETRIES; attempt += 1) {
          // eslint-disable-next-line no-await-in-loop
          const result = orderReference
            ? await BookingAPI.settlePayment(orderReference)
            : await BookingAPI.getConfirmation({ token: token as string })
          if (stopped) return

          const next = toState(result)
          if (next !== 'retry') {
            setState(next)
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

  // Leave this page for the "describe your need" step as soon as the booking
  // is paid — the first thing still missing in the pay-first order. The
  // format and the city travel along: they were baked into the gateway's own
  // returnUrl, so they survive the round trip and do not have to be re-asked.
  useEffect(() => {
    if (state.kind === 'schedule') {
      const forward = new URLSearchParams()
      forward.set('annulation', state.token)
      const format = router.query.format
      const ville = router.query.ville
      if (typeof format === 'string') forward.set('format', format)
      if (typeof ville === 'string') forward.set('ville', ville)
      router.replace(`/rendez-vous/besoin?${forward.toString()}`)
    }
  }, [state, router])

  const confirmed = state.kind === 'confirmed' ? state.confirmed : null
  // Arriving from the page where the time was just changed.
  const moved = router.query.deplace === '1'
  const summary = confirmed?.summary ?? null
  const cancelToken = summary?.cancellationToken ?? queryToken
  const cancelHref = cancelToken
    ? `${
        typeof window === 'undefined' ? '' : window.location.origin
      }/rendez-vous/annuler?token=${encodeURIComponent(cancelToken)}`
    : ''

  return (
    <>
      <Head>
        <title>Votre rendez-vous | Qanoune</title>
      </Head>

      <div className='bc_page'>
        <div className='bc_card'>
          {(state.kind === 'checking' || state.kind === 'schedule') && (
            <p className='bc_state'>
              <FaSpinner /> &nbsp;{' '}
              {state.kind === 'schedule'
                ? 'Paiement reçu — ouverture de la suite de votre réservation…'
                : 'Vérification du paiement…'}
            </p>
          )}

          {state.kind === 'confirmed' && (
            <>
              <span className='bc_badge' aria-hidden='true'>
                <LuCheck />
              </span>
              <h1>
                {moved
                  ? 'Rendez-vous déplacé'
                  : summary?.free
                    ? 'Rendez-vous confirmé'
                    : 'Paiement reçu, rendez-vous confirmé'}
              </h1>
              {moved && (
                <p className='bc_lead'>
                  Votre rendez-vous a été déplacé : le créneau ci-dessous est le
                  seul qui s’applique, l’ancien est libéré. Un e-mail vous le
                  confirme.
                </p>
              )}

              {summary ? (
                <p className='bc_lead'>
                  {!summary.free && (
                    <>
                      <strong>{summary.paidLabel}</strong>
                      {summary.otherLabel && (
                        <>
                          {' '}
                          (<span className='bc_alt'>{summary.otherLabel}</span>)
                        </>
                      )}{' '}
                      réglés.{' '}
                    </>
                  )}
                  {summary.emailSent && summary.clientEmail ? (
                    <>
                      Un e-mail de confirmation a été envoyé à{' '}
                      <strong>{summary.clientEmail}</strong>.
                    </>
                  ) : (
                    <>Le récapitulatif de votre rendez-vous est ci-dessous.</>
                  )}
                </p>
              ) : (
                <p className='bc_lead'>
                  Votre rendez-vous est enregistré. Les détails vous seront
                  communiqués par e-mail.
                </p>
              )}

              {summary && (
                <dl className='bc_details'>
                  <Detail label='Prestation'>{summary.serviceName}</Detail>
                  <Detail label='Format'>{summary.format}</Detail>
                  <Detail label='Créneau'>
                    {upperFirst(summary.startLabel)} ({summary.zoneLabel})
                  </Detail>
                  <Detail label='Salle Google Meet'>
                    {summary.meetLink ? (
                      <a
                        href={summary.meetLink}
                        target='_blank'
                        rel='noreferrer'
                      >
                        {summary.meetLink}
                      </a>
                    ) : (
                      'Communiquée avant le rendez-vous'
                    )}
                  </Detail>
                </dl>
              )}

              {summary && (
                <div className='bc_actions'>
                  <a
                    className='bc_btn is_primary'
                    href={summary.calendarUrl}
                    target='_blank'
                    rel='noreferrer'
                  >
                    <LuCalendarPlus /> Ajouter à Google Agenda
                  </a>
                  {summary.meetLink && (
                    <a
                      className='bc_btn'
                      href={summary.meetLink}
                      target='_blank'
                      rel='noreferrer'
                    >
                      <LuVideo /> Ouvrir le lien Meet
                    </a>
                  )}
                  {confirmed && (
                    <button
                      type='button'
                      className='bc_btn'
                      onClick={() => setShowEmail(true)}
                    >
                      <LuMail /> Voir l’e-mail de confirmation
                    </button>
                  )}
                </div>
              )}

              {summary && <hr className='bc_rule' />}

              {summary?.meetLink && (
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
                    <strong>À noter :</strong> l’événement est créé dans le
                    Google Agenda de l’équipe Qanoune : vous recevez
                    l’invitation automatiquement, et tout report se synchronise
                    des deux côtés.
                  </p>
                </div>
              )}

              {cancelHref && (
                <div className='bc_cancel'>
                  <strong>Conservez ce lien pour annuler</strong>
                  Aucun compte n’est nécessaire, mais c’est le seul moyen
                  d’annuler vous-même.
                  <br />
                  <a href={cancelHref}>{cancelHref}</a>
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
                Si un montant a été débité, votre rendez-vous sera confirmé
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

          {state.kind === 'expired' && (
            <>
              <span className='bc_badge is_warn' aria-hidden='true'>
                <LuAlertTriangle />
              </span>
              <h1>Délai de paiement dépassé</h1>
              <p className='bc_lead'>
                Le paiement n’a pas été confirmé dans le délai prévu. Si un
                montant a été débité, votre réservation sera rétablie
                automatiquement ou vous serez remboursé. Écrivez-nous à
                contact@qanoune.com en cas de doute.
              </p>
              <div className='bc_actions'>
                <Link href='/reservation'>
                  <a className='bc_btn is_primary'>Reprendre la réservation</a>
                </Link>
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
                <Link href='/reservation'>
                  <a className='bc_btn is_primary'>Reprendre la réservation</a>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {showEmail && confirmed && (
        <EmailPreview
          email={confirmed.email}
          to={confirmed.summary.clientEmail}
          onClose={() => setShowEmail(false)}
        />
      )}
    </>
  )
}

Page.getLayout = (page: React.ReactNode) => (
  <Layout mClass='menu_four hosting_menu' nClass='w_menu' slogo='sticky_logo'>
    {page}
  </Layout>
)

export default Page
