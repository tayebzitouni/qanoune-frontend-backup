import React from 'react'

import { ConsultationType } from '@/api/models/booking'

import {
  PRACTICE_ZONE,
  browserZone,
  formatDateTime,
  formatDuration,
  formatPrice,
  showsDifferentTime,
} from './format'

type Props = {
  consultationType: ConsultationType
  startAt: string
  professionalName: string
  note: string
  onNoteChange: (note: string) => void
  children: React.ReactNode
}

/**
 * What is about to be booked, and for how much.
 *
 * The amount shown is the amount charged, in its own currency — the issue is
 * explicit that nothing may be silently converted.
 */
const Summary = ({
  consultationType,
  startAt,
  professionalName,
  note,
  onNoteChange,
  children,
}: Props) => {
  const visitorZone = browserZone()
  const elsewhere = showsDifferentTime(startAt, visitorZone)

  return (
    <div className='border rounded p-4 mt-4'>
      <h6 className='f_p f_600 f_size_16 t_color3 mb-3'>Récapitulatif</h6>

      <div className='row'>
        <div className='col-md-6 info_item'>
          <p>Professionnel</p>
          <h6>{professionalName}</h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Prestation</p>
          <h6>
            {consultationType.name} (
            {formatDuration(consultationType.durationMinutes)})
          </h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Date et heure — heure d&apos;Alger ({PRACTICE_ZONE})</p>
          <h6 className='text-capitalize'>{formatDateTime(startAt)}</h6>
          {elsewhere && (
            <small className='text-muted'>
              soit {formatDateTime(startAt, visitorZone)} chez vous (
              {visitorZone})
            </small>
          )}
        </div>
        <div className='col-md-6 info_item'>
          <p>Montant</p>
          <h6>
            {formatPrice(
              consultationType.priceAmount,
              consultationType.currency,
            )}
          </h6>
        </div>
      </div>

      <div className='form-group mt-3'>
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

      <p className='f_p f_400 text-muted'>
        Le rendez-vous se tient en visioconférence. Le lien Google Meet est
        affiché après confirmation et envoyé par email.
      </p>

      <div className='mt-3'>{children}</div>
    </div>
  )
}

export default Summary
