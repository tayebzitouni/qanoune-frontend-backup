import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaCalendarAlt } from 'react-icons/fa'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ConsultationType, Slot } from '@/api/models/booking'

import BookingModal from './BookingModal'
import {
  BOOKING_HORIZON_DAYS,
  PRACTICE_ZONE,
  practiceDayKey,
  todayKey,
} from './format'
import { GuestDetails, emptyGuest, validateGuest } from './GuestDetailsForm'
import { STEPS, StepKey } from './Stepper'

type Props = {
  professionalId: string
  professionalName: string
}

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * The slots to fetch for a month on screen, clamped to the bookable window.
 *
 * A month at a time rather than a week, because the calendar has to know
 * which days are open before anyone picks one — that is the whole point of
 * showing it. Asking for the past, or beyond the horizon, would only return
 * slots the interface refuses to offer.
 */
const monthWindow = (year: number, month: number): { from: Date; to: Date } => {
  const now = new Date()
  const horizon = new Date(now.getTime() + BOOKING_HORIZON_DAYS * DAY_MS)

  const first = new Date(Date.UTC(year, month, 1))
  const last = new Date(Date.UTC(year, month + 1, 1))

  return {
    from: first > now ? first : now,
    to: last < horizon ? last : horizon,
  }
}

/**
 * Booking, from the professional's page.
 *
 * No account, no sign-in: a visitor picks a consultation and a slot, gives
 * the details needed to reach them, and is done — the bargain the previous
 * Calendly flow struck. The email is the one field that really matters: it is
 * where Google sends the invitation, and the only handle the client keeps on
 * the booking afterwards.
 *
 * This component owns the state and the modal only renders it. Keeping the
 * two apart is what lets someone step backwards without losing anything they
 * have already chosen.
 */
const BookingWidget = ({ professionalId, professionalName }: Props) => {
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<StepKey>('prestation')
  // How far they have got, so completed steps stay clickable.
  const [furthest, setFurthest] = useState(0)

  const [types, setTypes] = useState<ConsultationType[]>([])
  const [typesLoaded, setTypesLoaded] = useState(false)
  const [typeId, setTypeId] = useState<string | null>(null)

  const [slots, setSlots] = useState<Slot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [startAt, setStartAt] = useState<string | null>(null)

  // The month the calendar is showing, and the day the strip starts from.
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [anchorDay, setAnchorDay] = useState(() => todayKey())

  const [note, setNote] = useState('')
  const [guest, setGuest] = useState<GuestDetails>(emptyGuest)
  const [guestErrors, setGuestErrors] = useState<Record<string, string>>({})
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || typesLoaded) return

    let cancelled = false
    BookingAPI.getConsultationTypes(professionalId)
      .then((list) => {
        if (cancelled) return
        setTypes(list)
        // One offering is not a choice: pick it so the first step is not a
        // list of one.
        if (list.length === 1) setTypeId(list[0].id)
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setTypesLoaded(true))

    return () => {
      cancelled = true
    }
  }, [open, typesLoaded, professionalId])

  const loadSlots = useCallback(
    (consultationTypeId: string, year: number, month: number) => {
      const { from, to } = monthWindow(year, month)

      // A month entirely outside the window has nothing to ask for.
      if (from >= to) {
        setSlots([])
        return
      }

      setSlotsLoading(true)
      setError(null)

      BookingAPI.getAvailability({
        professionalId,
        consultationTypeId,
        from,
        to,
      })
        .then((found) => {
          setSlots(found)

          // Land on a day that has something. Anchoring on today leaves the
          // first column showing a bare dash whenever today is already over,
          // which reads as "nothing available" rather than "look further on".
          setAnchorDay((current) => {
            const open = found.map((s) => practiceDayKey(s.start)).sort()
            if (!open.length) return current
            return open.includes(current) ? current : open[0]
          })
        })
        .catch((e) => {
          setSlots([])
          setError(e.message)
        })
        .finally(() => setSlotsLoading(false))
    },
    [professionalId],
  )

  useEffect(() => {
    if (typeId) loadSlots(typeId, visibleMonth.year, visibleMonth.month)
  }, [typeId, visibleMonth, loadSlots])

  const goTo = (index: number) => {
    setStep(STEPS[index].key)
    setFurthest((f) => Math.max(f, index))
  }

  const next = () => {
    const index = STEPS.findIndex((s) => s.key === step)

    // Details are checked on the way out of their own step, so nobody reaches
    // the summary with an address that cannot receive the invitation.
    if (step === 'coordonnees') {
      const problems = validateGuest(guest)
      setGuestErrors(problems)
      if (Object.keys(problems).length) return
    }

    goTo(Math.min(index + 1, STEPS.length - 1))
  }

  const back = () => {
    const index = STEPS.findIndex((s) => s.key === step)
    if (index > 0) setStep(STEPS[index - 1].key)
  }

  const selectType = (id: string) => {
    setTypeId(id)
    // A different consultation has a different duration, so the times already
    // on screen no longer apply.
    setStartAt(null)
  }

  const confirm = async () => {
    if (!typeId || !startAt) return

    const problems = validateGuest(guest)
    if (Object.keys(problems).length) {
      setGuestErrors(problems)
      setStep('coordonnees')
      return
    }

    setBooking(true)
    setError(null)

    const origin = window.location.origin
    try {
      const held = await BookingAPI.book({
        professionalId,
        consultationTypeId: typeId,
        startAt,
        timezone: PRACTICE_ZONE,
        firstName: guest.firstName.trim(),
        lastName: guest.lastName.trim(),
        email: guest.email.trim(),
        phone: guest.phone.trim() || undefined,
        country: guest.country.trim() || undefined,
        clientNote: note || undefined,
        returnUrl: `${origin}/rendez-vous/confirmation`,
        failUrl: `${origin}/rendez-vous/echec`,
      })

      // A paid consultation goes to the gateway; a free one is already booked.
      if (held.redirectUrl) {
        window.location.assign(held.redirectUrl)
        return
      }

      // The token is the only handle on this booking — nobody signed in.
      const token = held.cancellationToken
        ? `&annulation=${encodeURIComponent(held.cancellationToken)}`
        : ''
      router.push(
        `/rendez-vous/confirmation?rdv=${held.appointment.id}${token}`,
      )
    } catch (e) {
      const err = e as BookingError

      // Someone else took it while this visitor was deciding. Send them back
      // to the calendar rather than leaving them on a summary that is no
      // longer true.
      if (err.status === 409) {
        setStartAt(null)
        setStep('creneau')
        if (typeId) loadSlots(typeId, visibleMonth.year, visibleMonth.month)
      }
      setError(err.message)
      setBooking(false)
    }
  }

  return (
    <div className='mt-4'>
      <button
        type='button'
        className='btn_three'
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
      >
        <FaCalendarAlt /> &nbsp; Prendre rendez-vous
      </button>

      <BookingModal
        open={open}
        onClose={() => setOpen(false)}
        professionalName={professionalName}
        step={step}
        furthest={furthest}
        onJump={goTo}
        onBack={back}
        onNext={next}
        types={types}
        typesLoaded={typesLoaded}
        typeId={typeId}
        onTypeChange={selectType}
        slots={slots}
        slotsLoading={slotsLoading}
        startAt={startAt}
        onSelectSlot={setStartAt}
        year={visibleMonth.year}
        month={visibleMonth.month}
        anchorDay={anchorDay}
        onAnchorChange={setAnchorDay}
        onMonthChange={(year, month) => setVisibleMonth({ year, month })}
        guest={guest}
        guestErrors={guestErrors}
        onGuestChange={setGuest}
        note={note}
        onNoteChange={setNote}
        booking={booking}
        error={error}
        onConfirm={confirm}
      />
    </div>
  )
}

export default BookingWidget
