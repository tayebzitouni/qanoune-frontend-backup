import React, { useEffect, useState } from 'react'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'

import { Slot } from '@/api/models/booking'
import {
  dayOfMonth,
  dayStrip,
  formatDay,
  formatTime,
  groupByDay,
  mondayOfWeek,
  WEEK_STRIP_DAYS,
  weekdayShort,
} from '@/components/Booking/format'

type Props = {
  slots: Slot[]
  /** The chosen start instant, or null. */
  value: string | null
  onChange: (startAt: string | null) => void
  /** A refusal to show under the hours ("Choisissez un créneau"). */
  error?: string
}

/**
 * The week strip and the hours under it.
 *
 * Shared by the booking funnel and by the page a paid client lands on to choose
 * their time, so the two can never offer slots differently. Every slot for the
 * whole bookable window arrives in one request, so paging between weeks is local
 * — no fetch per week, and no spinner between them.
 *
 * Which weeks the arrows offer is derived from the days that actually have
 * slots rather than from a horizon constant: the server caps how far ahead it
 * will sell, and duplicating that number here is how the two would drift apart.
 */
const SlotPicker = ({ slots, value, onChange, error }: Props) => {
  const days = groupByDay(slots)
  const openDays = days.map((d) => d.day)

  const [dayKey, setDayKey] = useState<string | null>(null)
  /** Monday of the week the strip is showing. */
  const [weekStart, setWeekStart] = useState<string | null>(null)

  // Land on the first day that has something rather than on today, which may
  // already be over and reads as "nothing available".
  useEffect(() => {
    const first = groupByDay(slots)[0]
    setDayKey(first ? first.day : null)
    setWeekStart(first ? mondayOfWeek(first.day) : null)
  }, [slots])

  const currentDay = days.find((d) => d.day === dayKey) ?? null
  const shownWeek =
    weekStart ?? (openDays[0] ? mondayOfWeek(openDays[0]) : null)

  const weekDays = shownWeek
    ? dayStrip(shownWeek, WEEK_STRIP_DAYS).map((key) => ({
        key,
        slots: days.find((d) => d.day === key)?.slots ?? [],
      }))
    : []

  const weekEnd = weekDays.length ? weekDays[weekDays.length - 1].key : null

  // openDays is ascending, so the last one before this week is the nearest.
  const earlierOpen = shownWeek
    ? [...openDays].reverse().find((d) => d < shownWeek)
    : undefined
  const previousWeek = earlierOpen ? mondayOfWeek(earlierOpen) : null

  const laterOpen = weekEnd ? openDays.find((d) => d > weekEnd) : undefined
  const nextWeek = laterOpen ? mondayOfWeek(laterOpen) : null

  const weekLabel =
    weekDays.length && weekEnd
      ? `${formatDay(`${weekDays[0].key}T12:00:00Z`)} — ${formatDay(
          `${weekEnd}T12:00:00Z`,
        )}`
      : ''

  return (
    <>
      <div className='resa_week'>
        <button
          type='button'
          className='resa_week_nav'
          aria-label='Semaine précédente'
          disabled={!previousWeek}
          onClick={() => previousWeek && setWeekStart(previousWeek)}
        >
          <LuChevronLeft />
        </button>

        <div className='resa_days'>
          {weekDays.map((d) => (
            <button
              key={d.key}
              type='button'
              className={`resa_day${d.key === dayKey ? ' is_selected' : ''}`}
              // A day the team does not work, or one already past, is shown
              // greyed rather than hidden: a gap in a Monday-to-Saturday row
              // reads as a bug, an empty column reads as "nothing that day".
              disabled={!d.slots.length}
              onClick={() => {
                setDayKey(d.key)
                onChange(null)
              }}
            >
              <b>{weekdayShort(d.key)}</b>
              <span>{dayOfMonth(d.key)}</span>
            </button>
          ))}
        </div>

        <button
          type='button'
          className='resa_week_nav'
          aria-label='Semaine suivante'
          disabled={!nextWeek}
          onClick={() => nextWeek && setWeekStart(nextWeek)}
        >
          <LuChevronRight />
        </button>
      </div>

      <p className='resa_week_label'>{weekLabel}</p>

      <div className='resa_hours'>
        {currentDay?.slots.map((s) => (
          <button
            key={s.start}
            type='button'
            className={`resa_hour${value === s.start ? ' is_selected' : ''}`}
            onClick={() => onChange(s.start)}
          >
            {formatTime(s.start)}
          </button>
        ))}
      </div>

      {error && <p className='resa_error'>{error}</p>}
    </>
  )
}

export default SlotPicker
