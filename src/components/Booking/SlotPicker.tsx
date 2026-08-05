import React from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Slot } from '@/api/models/booking'

import {
  PRACTICE_ZONE,
  browserZone,
  formatTime,
  groupByDay,
  showsDifferentTime,
} from './format'

type Props = {
  slots: Slot[]
  selected: string | null
  loading: boolean
  weekOffset: number
  onSelect: (startIso: string) => void
  onWeekChange: (offset: number) => void
}

/**
 * The calendar: free slots for one week, grouped by day.
 *
 * Times are shown in the practice's zone and labelled as such — a visitor in
 * another country booking a video call needs to know which clock they are
 * reading. When their own clock says something different, the slot carries
 * both.
 */
const SlotPicker = ({
  slots,
  selected,
  loading,
  weekOffset,
  onSelect,
  onWeekChange,
}: Props) => {
  const days = groupByDay(slots)
  const visitorZone = browserZone()

  return (
    <div className='booking_slots'>
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <button
          type='button'
          className='btn btn-sm btn-outline-secondary'
          onClick={() => onWeekChange(weekOffset - 1)}
          disabled={weekOffset <= 0 || loading}
        >
          ← Semaine précédente
        </button>
        <span className='f_p f_400'>
          {weekOffset === 0 ? 'Cette semaine' : `Dans ${weekOffset} semaine(s)`}
        </span>
        <button
          type='button'
          className='btn btn-sm btn-outline-secondary'
          onClick={() => onWeekChange(weekOffset + 1)}
          disabled={loading}
        >
          Semaine suivante →
        </button>
      </div>

      <p className='f_p f_400 text-muted mb-3'>
        Horaires affichés à l&apos;heure d&apos;Alger ({PRACTICE_ZONE}).
      </p>

      {loading && (
        <p className='text-center py-4'>
          <FaSpinner /> Chargement des créneaux…
        </p>
      )}

      {!loading && days.length === 0 && (
        <div className='alert alert-light border'>
          Aucun créneau libre sur cette semaine.{' '}
          <button
            type='button'
            className='btn btn-link p-0 align-baseline'
            onClick={() => onWeekChange(weekOffset + 1)}
          >
            Voir la semaine suivante
          </button>
          .
        </div>
      )}

      {!loading &&
        days.map((day) => (
          <div key={day.day} className='mb-4'>
            <h6 className='f_p f_600 f_size_16 t_color3 text-capitalize'>
              {day.label}
            </h6>
            <div className='d-flex flex-wrap' style={{ gap: '8px' }}>
              {day.slots.map((slot) => {
                const isSelected = selected === slot.start
                const elsewhere = showsDifferentTime(slot.start, visitorZone)
                return (
                  <button
                    key={slot.start}
                    type='button'
                    aria-pressed={isSelected}
                    className={`btn btn-sm ${
                      isSelected ? 'btn-primary' : 'btn-outline-primary'
                    }`}
                    onClick={() => onSelect(slot.start)}
                  >
                    {formatTime(slot.start)}
                    {elsewhere && (
                      <small className='d-block'>
                        {formatTime(slot.start, visitorZone)} chez vous
                      </small>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
    </div>
  )
}

export default SlotPicker
