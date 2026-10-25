import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaSpinner } from 'react-icons/fa'
import {
  LuAlertTriangle,
  LuCalendarCheck,
  LuCalendarClock,
} from 'react-icons/lu'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ScheduleInfo, Slot } from '@/api/models/booking'
import {
  BOOKING_HORIZON_DAYS,
  formatDateTime,
  PRACTICE_ZONE,
} from '@/components/Booking/format'
import SlotPicker from '@/components/Reservation/SlotPicker'
import Layout from '@/Layouts/Layout'

const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000

/**
 * How close to its start a consultation can still be moved by the client alone.
 * The same cutoff as cancelling; the server enforces it, this only says so before
 * the client picks a time that would be refused.
 */
const CUTOFF_HOURS = 24

type State =
  | { kind: 'loading' }
  | { kind: 'invalid'; message: string }
  /** Not a confirmed consultation: cancelled, still to schedule, already over… */
  | { kind: 'other'; info: ScheduleInfo }
  | { kind: 'too_late'; info: ScheduleInfo }
  | { kind: 'ready'; info: ScheduleInfo }

/**
 * Move a confirmed consultation to another time.
 *
 * Keyed on the personal token in the link, like cancelling: nobody needs to be
 * signed in. Choosing a new time replaces the old one — the server re-checks the
 * diary, replaces the Meet room, restarts the reminders and tells both people
 * which time now applies and that the previous one does not.
 */
const Page = () => {
  const router = useRouter()
  const token = router.query.annulation as string | undefined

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
          'Ce lien ne contient pas de référence de réservation. Utilisez le lien reçu par e-mail ou depuis votre espace.',
      })
      return undefined
    }

    let cancelled = false
    BookingAPI.getScheduleInfo(token)
      .then((info) => {
        if (cancelled) return
        if (info.status !== 'confirmed' || !info.startAt) {
          setState({ kind: 'other', info })
          return
        }
        if (
          new Date(info.startAt).getTime() - Date.now() <
          CUTOFF_HOURS * HOUR_MS
        ) {
          setState({ kind: 'too_late', info })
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
  }, [router.isReady, token, loadSlots])

  const confirm = async () => {
    if (state.kind !== 'ready' || !startAt || !token) return
    setSubmitting(true)
    setError(null)
    try {
      await BookingAPI.reschedule({ token, startAt, timezone: PRACTICE_ZONE })
      router.push(
        `/rendez-vous/confirmation?annulation=${encodeURIComponent(token)}&deplace=1`,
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
        <title>Modifier mon rendez-vous | Qanoune</title>
        <meta name='robots' content='noindex' />
      </Head>

      <div className='resa_page'>
        <section className='resa_hero'>
          <div className='resa_hero_inner'>
            <h1>
              <span className='qa_highlight'>
                <span>Modifier</span>
              </span>{' '}
              mon rendez-vous
            </h1>
            <p className='resa_hero_lead'>
              Choisissez un autre jour ou une autre heure : l’ancien créneau est
              libéré.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <div className='resa_card is_wizard'>
            {state.kind === 'loading' && (
              <p className='resa_hint'>
                <FaSpinner /> &nbsp; Chargement de votre rendez-vous…
              </p>
            )}

            {state.kind === 'invalid' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle /> {state.message}
                </p>
                <div className='resa_actions'>
                  <Link href='/mon-espace?section=appointments'>
                    <a className='qa_btn is_primary'>Mes rendez-vous</a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'other' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle />
                  {state.info.status === 'awaiting_slot'
                    ? ' Cette réservation n’a pas encore de créneau : choisissez-le depuis votre espace.'
                    : ' Ce rendez-vous ne peut plus être déplacé (il est annulé, terminé ou n’est pas confirmé).'}
                </p>
                <div className='resa_actions'>
                  <Link href='/mon-espace?section=appointments'>
                    <a className='qa_btn is_primary'>Mes rendez-vous</a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'too_late' && (
              <div className='resa_step'>
                <p className='resa_alert'>
                  <LuAlertTriangle /> Il est trop tard pour déplacer ce
                  rendez-vous (moins de {CUTOFF_HOURS} h avant son début).
                  Écrivez-nous à contact@qanoune.com : l’équipe vous aidera.
                </p>
                <div className='resa_actions'>
                  <Link href='/mon-espace?section=appointments'>
                    <a className='qa_btn is_primary'>Mes rendez-vous</a>
                  </Link>
                </div>
              </div>
            )}

            {state.kind === 'ready' && (
              <div className='resa_step'>
                <div className='resa_paid'>
                  <span className='resa_paid_icon' aria-hidden='true'>
                    <LuCalendarClock />
                  </span>
                  <p>
                    <strong>Créneau actuel :</strong>{' '}
                    {formatDateTime(state.info.startAt as string)} (heure
                    d’Alger) — {state.info.serviceName}. Il sera remplacé par le
                    créneau que vous choisissez ci-dessous.
                  </p>
                </div>

                <h2>
                  {state.info.firstName
                    ? `${state.info.firstName}, quel nouveau créneau vous convient ?`
                    : 'Quel nouveau créneau vous convient ?'}
                </h2>
                <div className='resa_step_body'>
                  {slotsLoading && (
                    <p className='resa_hint'>Chargement des créneaux…</p>
                  )}

                  {!slotsLoading && slots.length === 0 && (
                    <p className='resa_alert'>
                      <LuAlertTriangle /> Aucun autre créneau disponible pour le
                      moment. Votre rendez-vous actuel est conservé.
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
                        Créneaux affichés à l’heure d’Alger.
                      </p>
                    </>
                  )}

                  {startAt && (
                    <div className='resa_choice'>
                      <LuCalendarCheck aria-hidden='true' />
                      <p>
                        Nouveau créneau :{' '}
                        <strong>{formatDateTime(startAt)}</strong> (heure
                        d’Alger) — {state.info.durationMinutes} min.
                      </p>
                    </div>
                  )}

                  {error && <p className='resa_error'>{error}</p>}
                </div>

                <hr className='resa_sep' />

                <div className='resa_actions'>
                  <Link href='/mon-espace?section=appointments'>
                    <a className='qa_btn is_ghost'>Garder mon créneau actuel</a>
                  </Link>
                  <button
                    type='button'
                    className='qa_btn is_primary'
                    onClick={confirm}
                    disabled={!startAt || submitting}
                  >
                    {submitting
                      ? 'Modification…'
                      : 'Confirmer le nouveau créneau'}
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
