import React, { useMemo } from 'react'
import { FaSpinner } from 'react-icons/fa'

import { Slot } from '@/api/models/booking'

import DayColumns from './DayColumns'
import {
  PRACTICE_ZONE,
  browserZone,
  dayStrip,
  horizonKey,
  practiceDayKey,
  todayKey,
} from './format'
import MonthCalendar from './MonthCalendar'
import useVisibleDays from './useVisibleDays'

type Props = {
  /** Every free slot in the month on screen. */
  slots: Slot[]
  loading: boolean
  selected: string | null
  year: number
  month: number
  /** Leftmost day of the strip; also the day the calendar highlights. */
  anchorDay: string
  onSelect: (iso: string) => void
  onAnchorChange: (dayKey: string) => void
  onMonthChange: (year: number, month: number) => void
}

/** Move a day key by whole days, in plain-date arithmetic. */
const shiftDay = (key: string, days: number): string => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/**
 * Choosing a time: the month for orientation, the days for the decision.
 *
 * The earlier version listed a week of times in one column, which answered
 * "what is free this week" but not "when could I come at all" — you had to
 * page forward blindly to find out. The calendar answers the second question
 * at a glance, and the columns answer the first.
 */
const SlotPicker = ({
  slots,
  loading,
  selected,
  year,
  month,
  anchorDay,
  onSelect,
  onAnchorChange,
  onMonthChange,
}: Props) => {
  const columns = useVisibleDays()
  const visitorZone = browserZone()

  const slotsByDay = useMemo(() => {
    const map = new Map<string, Slot[]>()
    slots.forEach((slot) => {
      const key = practiceDayKey(slot.start)
      const list = map.get(key)
      if (list) list.push(slot)
      else map.set(key, [slot])
    })
    return map
  }, [slots])

  const days = dayStrip(anchorDay, columns)

  const shift = (delta: number) => {
    const moved = shiftDay(anchorDay, delta)

    // Never past either end of the bookable window.
    let clamped = moved
    if (moved < todayKey()) clamped = todayKey()
    else if (moved > horizonKey()) clamped = anchorDay

    onAnchorChange(clamped)

    // Following the strip across a month boundary should turn the calendar
    // page too, or the highlighted day sits in a month nobody is looking at.
    const [y, m] = clamped.split('-').map(Number)
    if (y !== year || m - 1 !== month) onMonthChange(y, m - 1)
  }

  return (
    <div className='booking_picker'>
      <p className='picker_zone'>
        Horaires à l&apos;heure d&apos;Alger ({PRACTICE_ZONE})
        {visitorZone !== PRACTICE_ZONE && (
          <span> — votre fuseau : {visitorZone}</span>
        )}
      </p>

      <div className='picker_grid'>
        <MonthCalendar
          year={year}
          month={month}
          openDays={new Set(Array.from(slotsByDay.keys()))}
          selectedDay={anchorDay}
          loading={loading}
          onSelectDay={onAnchorChange}
          onMonthChange={onMonthChange}
        />

        {loading ? (
          <p className='picker_loading'>
            <FaSpinner /> &nbsp;Chargement des créneaux…
          </p>
        ) : (
          <DayColumns
            days={days}
            slotsByDay={slotsByDay}
            selectedSlot={selected}
            anchorDay={anchorDay}
            onSelectSlot={onSelect}
            onShift={shift}
          />
        )}
      </div>

      {!loading && slotsByDay.size === 0 && (
        <p className='picker_empty'>
          Aucun créneau libre ce mois-ci. Essayez le mois suivant.
        </p>
      )}
    </div>
  )
}

export default SlotPicker
