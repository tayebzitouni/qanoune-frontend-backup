import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaCalendarAlt } from 'react-icons/fa'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ConsultationType, Slot } from '@/api/models/booking'

import BookingModal from './BookingModal'
import { PRACTICE_ZONE } from './format'
import { GuestDetails, emptyGuest, validateGuest } from './GuestDetailsForm'
import { STEPS, StepKey } from './Stepper'

type Props = {
  professionalId: string
  professionalName: string
}

const DAY_MS = 24 * 60 * 60 * 1000

/** The window shown at once: a week starting today, then a week at a time. */
const weekWindow = (offset: number): { from: Date; to: Date } => {
  const now = new Date()
  const from =
    offset === 0 ? now : new Date(now.getTime() + offset * 7 * DAY_MS)
  return { from, to: new Date(from.getTime() + 7 * DAY_MS) }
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
  const [weekOffset, setWeekOffset] = useState(0)
  const [startAt, setStartAt] = useState<string | null>(null)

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
    (consultationTypeId: string, offset: number) => {
      setSlotsLoading(true)
      setError(null)
      const { from, to } = weekWindow(offset)

      BookingAPI.getAvailability({
        professionalId,
        consultationTypeId,
        from,
        to,
      })
        .then(setSlots)
        .catch((e) => {
          setSlots([])
          setError(e.message)
        })
        .finally(() => setSlotsLoading(false))
    },
    [professionalId],
  )

  useEffect(() => {
    if (typeId) loadSlots(typeId, weekOffset)
  }, [typeId, weekOffset, loadSlots])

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
        if (typeId) loadSlots(typeId, weekOffset)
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
        weekOffset={weekOffset}
        startAt={startAt}
        onSelectSlot={setStartAt}
        onWeekChange={setWeekOffset}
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
