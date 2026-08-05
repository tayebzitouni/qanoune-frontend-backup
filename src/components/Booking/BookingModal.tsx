import React from 'react'
import { FaArrowLeft, FaSpinner } from 'react-icons/fa'
import Modal from 'react-responsive-modal'
import 'react-responsive-modal/styles.css'

import { ConsultationType, Slot } from '@/api/models/booking'

import ConsultationPicker from './ConsultationPicker'
import {
  PRACTICE_ZONE,
  browserZone,
  formatDateTime,
  formatDuration,
  formatPrice,
  showsDifferentTime,
} from './format'
import GuestDetailsForm, { GuestDetails } from './GuestDetailsForm'
import SlotPicker from './SlotPicker'
import Stepper, { STEPS, StepKey } from './Stepper'

type Props = {
  open: boolean
  onClose: () => void
  professionalName: string

  step: StepKey
  furthest: number
  onJump: (index: number) => void
  onBack: () => void
  onNext: () => void

  types: ConsultationType[]
  typesLoaded: boolean
  typeId: string | null
  onTypeChange: (id: string) => void

  slots: Slot[]
  slotsLoading: boolean
  startAt: string | null
  onSelectSlot: (iso: string) => void
  year: number
  month: number
  anchorDay: string
  onAnchorChange: (dayKey: string) => void
  onMonthChange: (year: number, month: number) => void

  guest: GuestDetails
  guestErrors: Record<string, string>
  onGuestChange: (guest: GuestDetails) => void
  note: string
  onNoteChange: (note: string) => void

  booking: boolean
  error: string | null
  onConfirm: () => void
}

/**
 * Booking, one decision at a time.
 *
 * The flow used to be a single column: a dropdown, a wall of times, a form
 * and a summary all at once. Splitting it means each screen asks one thing,
 * and the stepper says how much is left — which matters most on a phone,
 * where the whole thing was previously a very long scroll.
 */
const BookingModal = (props: Props) => {
  const {
    open,
    onClose,
    professionalName,
    step,
    furthest,
    onJump,
    onBack,
    onNext,
    types,
    typesLoaded,
    typeId,
    onTypeChange,
    slots,
    slotsLoading,
    startAt,
    onSelectSlot,
    year,
    month,
    anchorDay,
    onAnchorChange,
    onMonthChange,
    guest,
    guestErrors,
    onGuestChange,
    note,
    onNoteChange,
    booking,
    error,
    onConfirm,
  } = props

  const selectedType = types.find((t) => t.id === typeId) ?? null
  const stepIndex = STEPS.findIndex((s) => s.key === step)
  const isLast = step === 'recapitulatif'

  // Each step names its own reason for being incomplete, rather than leaving
  // a disabled button with no explanation.
  const blocked =
    (step === 'prestation' && !typeId) || (step === 'creneau' && !startAt)

  const visitorZone = browserZone()
  const elsewhere = startAt ? showsDifferentTime(startAt, visitorZone) : false

  return (
    <Modal
      open={open}
      onClose={onClose}
      center
      classNames={{ modal: 'booking_modal' }}
      styles={{
        modal: {
          maxWidth: step === 'creneau' ? 880 : 640,
          width: '100%',
          padding: 0,
          borderRadius: 16,
          margin: 12,
        },
        overlay: { background: 'rgba(23, 20, 61, 0.55)' },
      }}
    >
      <div className='booking_shell'>
        <header className='head'>
          <p className='eyebrow'>Prendre rendez-vous</p>
          <h4 className='who'>{professionalName}</h4>
        </header>

        <div className='body'>
          <Stepper current={step} furthest={furthest} onJump={onJump} />

          {error && (
            <div className='alert alert-warning' role='alert'>
              {error}
            </div>
          )}

          {step === 'prestation' && (
            <>
              {!typesLoaded && (
                <p className='muted'>
                  <FaSpinner /> &nbsp;Chargement des prestations…
                </p>
              )}
              {typesLoaded && types.length === 0 && !error && (
                <p className='muted'>
                  {professionalName} ne propose pas encore de rendez-vous en
                  ligne.
                </p>
              )}
              {types.length > 0 && (
                <ConsultationPicker
                  types={types}
                  selected={typeId}
                  onSelect={onTypeChange}
                />
              )}
            </>
          )}

          {step === 'creneau' && (
            <SlotPicker
              slots={slots}
              selected={startAt}
              loading={slotsLoading}
              year={year}
              month={month}
              anchorDay={anchorDay}
              onSelect={onSelectSlot}
              onAnchorChange={onAnchorChange}
              onMonthChange={onMonthChange}
            />
          )}

          {step === 'coordonnees' && (
            <>
              <p className='muted'>
                Ces informations servent à vous envoyer l&apos;invitation et le
                lien de visioconférence. Aucun compte n&apos;est nécessaire.
              </p>
              <GuestDetailsForm
                guest={guest}
                errors={guestErrors}
                onChange={onGuestChange}
              />
              <div className='form-group'>
                <label className='f_p f_400' htmlFor='booking-note'>
                  Un mot sur votre demande (facultatif)
                </label>
                <textarea
                  id='booking-note'
                  className='form-control'
                  rows={3}
                  maxLength={1000}
                  value={note}
                  onChange={(e) => onNoteChange(e.target.value)}
                />
              </div>
            </>
          )}

          {step === 'recapitulatif' && selectedType && startAt && (
            <div className='recap'>
              <dl>
                <div>
                  <dt>Professionnel</dt>
                  <dd>{professionalName}</dd>
                </div>
                <div>
                  <dt>Prestation</dt>
                  <dd>
                    {selectedType.name}
                    {/* Several consultations are named after their length
                        ("Orientation 15 min"), so repeating it reads as a
                        stutter. Only add it when it is not already there. */}
                    {!selectedType.name.includes(
                      formatDuration(selectedType.durationMinutes),
                    ) && (
                      <small>
                        {formatDuration(selectedType.durationMinutes)}
                      </small>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Date et heure</dt>
                  <dd className='cap'>
                    {formatDateTime(startAt)}
                    <small>heure d&apos;Alger ({PRACTICE_ZONE})</small>
                    {elsewhere && (
                      <small>
                        soit {formatDateTime(startAt, visitorZone)} chez vous
                      </small>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Vous</dt>
                  <dd>
                    {guest.firstName} {guest.lastName}
                    <small>{guest.email}</small>
                    {guest.country && <small>{guest.country}</small>}
                  </dd>
                </div>
                <div className='total'>
                  <dt>Montant</dt>
                  <dd>
                    {formatPrice(
                      selectedType.priceAmount,
                      selectedType.currency,
                    )}
                  </dd>
                </div>
              </dl>

              <p className='muted small'>
                Le rendez-vous se tient en visioconférence. Le lien Google Meet
                s&apos;affiche juste après et vous est envoyé par email.
              </p>
            </div>
          )}
        </div>

        <footer className='foot'>
          <button
            type='button'
            className='ghost'
            onClick={onBack}
            disabled={stepIndex === 0 || booking}
          >
            <FaArrowLeft /> &nbsp;Retour
          </button>

          {isLast ? (
            <button
              type='button'
              className='primary'
              onClick={onConfirm}
              disabled={booking}
            >
              {booking ? (
                <>
                  <FaSpinner /> &nbsp;Réservation…
                </>
              ) : selectedType && selectedType.priceAmount > 0 ? (
                `Payer ${formatPrice(
                  selectedType.priceAmount,
                  selectedType.currency,
                )}`
              ) : (
                'Confirmer le rendez-vous'
              )}
            </button>
          ) : (
            <button
              type='button'
              className='primary'
              onClick={onNext}
              disabled={blocked}
            >
              Continuer
            </button>
          )}
        </footer>
      </div>
    </Modal>
  )
}

export default BookingModal
