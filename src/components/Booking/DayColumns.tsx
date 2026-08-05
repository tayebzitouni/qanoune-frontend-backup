import React from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

import { Slot } from '@/api/models/booking'

import {
  dayOfMonth,
  formatTime,
  horizonKey,
  todayKey,
  weekdayShort,
} from './format'

type Props = {
  /** Day keys to show, left to right. */
  days: string[]
  slotsByDay: Map<string, Slot[]>
  selectedSlot: string | null
  /** The day the calendar has highlighted, shown filled in the header. */
  anchorDay: string | null
  onSelectSlot: (iso: string) => void
  onShift: (deltaDays: number) => void
}

/**
 * Times, a day per column.
 *
 * A day with nothing free shows a dash rather than disappearing: the columns
 * are a strip of consecutive dates, and dropping the empty ones would make
 * the strip lie about which dates it covers. That is also why the weekend
 * reads as closed rather than missing.
 */
const DayColumns = ({
  days,
  slotsByDay,
  selectedSlot,
  anchorDay,
  onSelectSlot,
  onShift,
}: Props) => {
  const today = todayKey()
  const horizon = horizonKey()

  const canGoBack = days[0] > today
  const canGoForward = days[days.length - 1] < horizon

  return (
    <div
      className='booking_days'
      // The hook decides how many columns fit; CSS lays them out.
      style={{ ['--booking-cols' as string]: days.length }}
    >
      <div className='days_head'>
        <button
          type='button'
          className='days_arrow'
          onClick={() => onShift(-days.length)}
          disabled={!canGoBack}
          aria-label='Jours précédents'
        >
          <FaChevronLeft />
        </button>

        <div className='days_labels'>
          {days.map((key) => (
            <div
              key={key}
              className={`day_label ${key === anchorDay ? 'is_anchor' : ''}`}
            >
              <span className='dow'>{weekdayShort(key)}</span>
              <span className='dom'>{dayOfMonth(key)}</span>
            </div>
          ))}
        </div>

        <button
          type='button'
          className='days_arrow'
          onClick={() => onShift(days.length)}
          disabled={!canGoForward}
          aria-label='Jours suivants'
        >
          <FaChevronRight />
        </button>
      </div>

      <div className='days_body'>
        {days.map((key) => {
          const slots = slotsByDay.get(key) ?? []

          return (
            <div key={key} className='day_column'>
              {slots.length === 0 ? (
                <span className='day_empty' aria-label='Aucun créneau'>
                  —
                </span>
              ) : (
                slots.map((slot) => (
                  <button
                    key={slot.start}
                    type='button'
                    className={`slot ${
                      selectedSlot === slot.start ? 'is_selected' : ''
                    }`}
                    onClick={() => onSelectSlot(slot.start)}
                    aria-pressed={selectedSlot === slot.start}
                  >
                    {formatTime(slot.start)}
                  </button>
                ))
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DayColumns
