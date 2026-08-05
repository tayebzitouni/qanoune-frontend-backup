import React from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

import {
  dayOfMonth,
  formatMonth,
  horizonKey,
  monthGrid,
  todayKey,
} from './format'

const WEEKDAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

type Props = {
  year: number
  month: number
  /** Days that actually have a free slot. */
  openDays: Set<string>
  selectedDay: string | null
  loading: boolean
  onSelectDay: (key: string) => void
  onMonthChange: (year: number, month: number) => void
}

/**
 * The month at a glance: which days can be booked at all.
 *
 * Its job is orientation, not selection — someone looking for "sometime the
 * week after next" needs to see the shape of the month before they care about
 * times. A day with nothing free is struck through rather than hidden, so the
 * absence reads as an answer instead of a gap.
 */
const MonthCalendar = ({
  year,
  month,
  openDays,
  selectedDay,
  loading,
  onSelectDay,
  onMonthChange,
}: Props) => {
  const today = todayKey()
  const horizon = horizonKey()

  // Months entirely outside the bookable window are not worth arrowing to.
  const firstOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const lastOfMonth = new Date(Date.UTC(year, month + 1, 0))
    .toISOString()
    .slice(0, 10)

  const canGoBack = firstOfMonth > today
  const canGoForward = lastOfMonth < horizon

  const step = (delta: number) => {
    const d = new Date(Date.UTC(year, month + delta, 1))
    onMonthChange(d.getUTCFullYear(), d.getUTCMonth())
  }

  return (
    <div className='booking_month'>
      <div className='month_head'>
        <span className='month_name'>{formatMonth(year, month)}</span>
        <span className='month_nav'>
          <button
            type='button'
            onClick={() => step(-1)}
            disabled={!canGoBack}
            aria-label='Mois précédent'
          >
            <FaChevronLeft />
          </button>
          <button
            type='button'
            onClick={() => step(1)}
            disabled={!canGoForward}
            aria-label='Mois suivant'
          >
            <FaChevronRight />
          </button>
        </span>
      </div>

      <div className='month_grid' role='grid'>
        {WEEKDAYS.map((label, i) => (
          // Two Mondays' worth of "M" and "D"/"S" repeat in French initials,
          // so the index is what keeps these keys apart.
          // eslint-disable-next-line react/no-array-index-key
          <span key={`${label}-${i}`} className='weekday'>
            {label}
          </span>
        ))}

        {monthGrid(year, month)
          .flat()
          .map((cell) => {
            const open = openDays.has(cell.key)
            const selected = cell.key === selectedDay
            const classes = [
              'day',
              cell.inMonth ? '' : 'is_outside',
              open ? 'is_open' : 'is_closed',
              selected ? 'is_selected' : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <button
                key={cell.key}
                type='button'
                className={classes}
                disabled={!open}
                onClick={() => onSelectDay(cell.key)}
                aria-pressed={selected}
              >
                {dayOfMonth(cell.key)}
              </button>
            )
          })}
      </div>

      {loading && <p className='month_loading'>Chargement…</p>}
    </div>
  )
}

export default MonthCalendar
