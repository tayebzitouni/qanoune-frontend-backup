import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import {
  LuAlertTriangle,
  LuBell,
  LuCalendarCheck,
  LuCheck,
  LuVideo,
} from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ScheduleInfo, Slot } from '@/api/models/booking'
import {
  BOOKING_HORIZON_DAYS,
  formatDateTime,
  PRACTICE_ZONE,
} from '@/components/Booking/format'
import SlotPicker from '@/components/Reservation/SlotPicker'
import Stepper from '@/components/Reservation/Stepper'
import Layout from '@/Layouts/Layout'

const DAY_MS = 24 * 60 * 60 * 1000

/** Where this page is in its life, so each situation says the right thing. */
type State =
  | { kind: 'loading' }
  | { kind: 'invalid'; message: string }
  /** Another state of the booking: already scheduled, cancelled, still unpaid… */
  | { kind: 'other'; info: ScheduleInfo }
  | { kind: 'ready'; info: ScheduleInfo }

/**
 * Step four of the E-Consultation: the time.
 *
 * The client lands here once the payment is confirmed (or straight after the
 * request when nothing was owed), and the page is keyed on the personal token in
 * the link — the same one the e-mail carries, so closing the tab loses nothing.
 * Choosing a slot is what confirms the consultation: the server then creates the
 * Google Meet event, e-mails the link, and files the appointment in the client
 * space with its reminders.
 */
const Page = () => {
  const router = useRouter()
  const token = router.query.annulation as string | undefined
  const justPaid = router.query.paye !== '0'

  const [state, setState] = useState<State>({ kind: 'loading' })
  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [startAt, setStartAt] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSlots = useCallback((info: ScheduleInfo) => {
    const now = new Date()
    setSlotsLoading(true)
    BookingAPI.getAvailability({
      professionalId: info.professionalAccountId ?? undefined,
      consultationTypeId: info.consultationTypeId,
      from: now,
      to: new Date(now.getTime() + BOOKING_HORIZON_DAYS * DAY_MS),
    })
      .then(setSlots)
      .catch((e) => setError((e as BookingError).message))
      .finally(() => setSlotsLoading(false))
  }, [])

  useEffect(() => {
    if (!router.isReady) return undefined
    if (!token) {
      setState({
        kind: 'invalid',
        message:
          'Ce lien ne contient pas de référence de réservation. Utilisez celui reçu par e-mail après votre paiement.',
      })
      return undefined
    }

    let cancelled = false
    BookingAPI.getScheduleInfo(token)
      .then((info) => {
        if (cancelled) return
        if (info.status === 'confirmed' || info.status === 'completed') {
          // Already scheduled (a second tab, a revisited e-mail): show the
          // confirmation rather than offering to book again.
          router.replace(
            `/rendez-vous/confirmation?annulation=${encodeURIComponent(token)}`,
          )
          return
        }
        if (info.status !== 'awaiting_slot') {
          setState({ kind: 'other', info })
          return
        }
        if (!info.subject) {
          // The need comes before the slot in the pay-first order. Reached
          // here directly — a stale link, a bookmark — there is still a step
          // to do first, so this never offers a calendar before it is done.
          router.replace(
            `/rendez-vous/besoin?annulation=${encodeURIComponent(token)}&paye=0`,
          )
          return
        }
        setState({ kind: 'ready', info })
        loadSlots(info)
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ kind: 'invalid', message: (e as BookingError).message })
        }
      })

    return () => {
      cancelled = true
    }
    // `router` is stable enough for a one-off redirect; the token is the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, token, loadSlots])

  const confirm = async () => {
    if (state.kind !== 'ready' || !startAt || !token) return
    setSubmitting(true)
    setError(null)
    try {
      const done = await BookingAPI.schedule({
        token,
        startAt,
        timezone: PRACTICE_ZONE,
      })
      router.push(
        `/rendez-vous/confirmation?rdv=${done.appointmentId ?? ''}&annulation=${encodeURIComponent(token)}`,
      )
    } catch (e) {
      const err = e as BookingError
      // Someone took it while they were deciding: refresh the calendar rather
      // than leaving a choice that is no longer true.
      if (err.status === 409) {
        setStartAt(null)
        loadSlots(state.info)
      }
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <Head>
        <title>Choisissez votre créneau | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='resa_page'>
        <section className='resa_hero'>
          <div className='resa_hero_inner'>
            <h1>
              <span className='qa_highlight'>
                <span>Choisissez</span>
              </span>{' '}
              votre créneau
            </h1>
            <p className='resa_hero_lead'>
              Dernière étape : le jour et l’heure de votre e-consultation.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <div className='resa_card is_wizard'>
            <Stepper active={3} />

            {state.kind === 'loading' && (
              <p className='resa_hint'>
                <FaSpinner /> &nbsp; Chargement de votre réservation…
              </p>
            )}

            {state.kind === 'invalid' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle /> {state.message}
                </p>
                <div className='resa_actions'>
                  <Link href='/reservation'>
                    <a className='qa_btn is_primary'>
                      Reprendre la réservation
                    </a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'other' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle />
                  {state.info.status === 'pending_payment'
                    ? ' Le paiement de cette réservation n’est pas encore confirmé. Revenez sur cette page dans quelques minutes : vous pourrez alors choisir votre créneau.'
                    : ' Cette réservation ne peut plus être planifiée (elle est annulée ou expirée). Si un montant a été débité, écrivez-nous à contact@qanoune.com.'}
                </p>
                <div className='resa_actions'>
                  <Link href='/reservation'>
                    <a className='qa_btn is_primary'>Nouvelle réservation</a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'ready' && (
              <div className='resa_step'>
                <div className='resa_paid'>
                  <span className='resa_paid_icon' aria-hidden='true'>
                    <LuCheck />
                  </span>
                  {justPaid ? (
                    <p>
                      <strong>Paiement reçu — merci.</strong> Votre
                      e-consultation est réglée. Choisissez maintenant le jour
                      et l’heure.
                    </p>
                  ) : (
                    <p>
                      <strong>Demande enregistrée.</strong> Cette consultation
                      est incluse dans votre abonnement : il ne reste qu’à
                      choisir le jour et l’heure.
                    </p>
                  )}
                </div>

                <h2>
                  {state.info.firstName
                    ? `${state.info.firstName}, quand souhaitez-vous être reçu ?`
                    : 'Quand souhaitez-vous être reçu ?'}
                </h2>
                <div className='resa_step_body'>
                  {slotsLoading && (
                    <p className='resa_hint'>Chargement des créneaux…</p>
                  )}

                  {!slotsLoading && slots.length === 0 && (
                    <p className='resa_alert'>
                      <LuAlertTriangle /> Aucun créneau disponible pour le
                      moment. Votre paiement est conservé : revenez sur cette
                      page dans quelques jours (le lien reçu par e-mail reste
                      valable) ou écrivez-nous à contact@qanoune.com.
                    </p>
                  )}

                  {slots.length > 0 && (
                    <>
                      <SlotPicker
                        slots={slots}
                        value={startAt}
                        onChange={setStartAt}
                      />
                      <p className='resa_hint'>
                        Créneaux affichés à l’heure d’Alger, synchronisés avec
                        l’agenda de l’équipe Qanoune.
                      </p>
                    </>
                  )}

                  {startAt && (
                    <div className='resa_choice'>
                      <LuCalendarCheck aria-hidden='true' />
                      <p>
                        Votre créneau :{' '}
                        <strong>{formatDateTime(startAt)}</strong> (heure
                        d’Alger) — {state.info.durationMinutes} min.
                      </p>
                    </div>
                  )}

                  <ul className='resa_after'>
                    <li>
                      <LuVideo aria-hidden='true' /> Dès que vous validez, le
                      lien Google Meet vous est envoyé par e-mail et ajouté à
                      votre espace client.
                    </li>
                    <li>
                      <LuBell aria-hidden='true' /> Des rappels vous sont
                      envoyés 24 h et 1 h avant la consultation (e-mail et
                      notification dans votre espace).
                    </li>
                  </ul>

                  {error && <p className='resa_error'>{error}</p>}
                </div>

                <hr className='resa_sep' />

                <div className='resa_actions'>
                  <Link
                    href={`/rendez-vous/annuler?token=${encodeURIComponent(
                      token ?? '',
                    )}`}
                  >
                    <a className='qa_btn is_ghost'>Annuler et être remboursé</a>
                  </Link>
                  <button
                    type='button'
                    className='qa_btn is_primary'
                    onClick={confirm}
                    disabled={!startAt || submitting}
                  >
                    {submitting ? 'Réservation…' : 'Confirmer ce créneau'}
                  </button>
                </div>
              </div>
            )}
          </div>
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
