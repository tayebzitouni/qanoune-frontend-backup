import { useRouter } from 'next/router'
import React, { useCallback, useEffect, useState } from 'react'
import { FaCalendarAlt, FaSpinner } from 'react-icons/fa'

import BookingAPI, { BookingError } from '@/api/booking.api'
import { ConsultationType, Slot } from '@/api/models/booking'

import { PRACTICE_ZONE, formatDuration, formatPrice } from './format'
import GuestDetailsForm, {
  GuestDetails,
  emptyGuest,
  validateGuest,
} from './GuestDetailsForm'
import SlotPicker from './SlotPicker'
import Summary from './Summary'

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
 * Booking, on the professional's page.
 *
 * No account, no sign-in, no detour: a visitor picks a consultation and a
 * slot, gives the details needed to reach them, and is done. That is the
 * bargain the previous Calendly flow struck, and putting a registration in
 * front of it only cost bookings.
 *
 * The email matters more than it looks — it is where Google sends the
 * invitation, and the only handle the client has on the booking afterwards.
 */
const BookingWidget = ({ professionalId, professionalName }: Props) => {
  const router = useRouter()

  const [open, setOpen] = useState(false)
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
        // One offering is not a choice: pick it and show the calendar.
        setTypeId(
          (current) => current ?? (list.length === 1 ? list[0].id : null),
        )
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

  const selectedType = types.find((t) => t.id === typeId) ?? null

  const confirm = async () => {
    if (!typeId || !startAt) return

    const problems = validateGuest(guest)
    setGuestErrors(problems)
    if (Object.keys(problems).length) return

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

      // Someone else took it while this visitor was deciding. Not a failure to
      // apologise for — reload the calendar so they can pick again.
      if (err.status === 409) {
        setStartAt(null)
        if (typeId) loadSlots(typeId, weekOffset)
      }
      setError(err.message)
      setBooking(false)
    }
  }

  if (!open) {
    return (
      <div className='mt-4'>
        <button
          type='button'
          className='btn_three'
          onClick={() => setOpen(true)}
        >
          <FaCalendarAlt /> &nbsp; Prendre rendez-vous
        </button>
      </div>
    )
  }

  return (
    <div className='job_info account_info mt-4'>
      <div className='sec_title'>
        <div className='info_head'>
          <h6 className='f_p f_600 f_size_18 t_color3'>
            <FaCalendarAlt /> &nbsp; Prendre rendez-vous
          </h6>
        </div>

        {error && (
          <div className='alert alert-warning' role='alert'>
            {error}
          </div>
        )}

        {!typesLoaded && (
          <p>
            <FaSpinner /> Chargement…
          </p>
        )}

        {typesLoaded && types.length === 0 && !error && (
          <p className='f_p f_400'>
            {professionalName} ne propose pas encore de rendez-vous en ligne.
          </p>
        )}

        {types.length > 0 && (
          <div className='form-group mb-4'>
            <label className='f_p f_400' htmlFor='booking-type'>
              Type de consultation
            </label>
            <select
              id='booking-type'
              className='form-control'
              value={typeId ?? ''}
              onChange={(e) => {
                setTypeId(e.target.value || null)
                setStartAt(null)
              }}
            >
              <option value=''>Choisissez une prestation…</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {formatDuration(t.durationMinutes)} —{' '}
                  {formatPrice(t.priceAmount, t.currency)}
                </option>
              ))}
            </select>
            {selectedType?.description && (
              <small className='form-text text-muted'>
                {selectedType.description}
              </small>
            )}
          </div>
        )}

        {typeId && (
          <SlotPicker
            slots={slots}
            selected={startAt}
            loading={slotsLoading}
            weekOffset={weekOffset}
            onSelect={setStartAt}
            onWeekChange={setWeekOffset}
          />
        )}

        {selectedType && startAt && (
          <Summary
            consultationType={selectedType}
            startAt={startAt}
            professionalName={professionalName}
            note={note}
            onNoteChange={setNote}
          >
            <GuestDetailsForm
              guest={guest}
              errors={guestErrors}
              onChange={setGuest}
            />

            <button
              type='button'
              className='btn_three'
              onClick={confirm}
              disabled={booking}
            >
              {booking ? (
                <>
                  <FaSpinner /> &nbsp; Réservation…
                </>
              ) : selectedType.priceAmount === 0 ? (
                'Confirmer le rendez-vous'
              ) : (
                `Payer ${formatPrice(
                  selectedType.priceAmount,
                  selectedType.currency,
                )}`
              )}
            </button>
          </Summary>
        )}
      </div>
    </div>
  )
}

export default BookingWidget
