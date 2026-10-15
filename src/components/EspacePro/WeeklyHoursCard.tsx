import React, { useCallback, useEffect, useState } from 'react'
import { LuCheck, LuPencil, LuPlus, LuX } from 'react-icons/lu'

import SpaceAPI, { WeeklyHour } from '@/api/space.api'
import { WEEK_DAYS } from '@/components/Space/format'

/** A week as one list of { start, end } windows per weekday (0 = Sunday). */
type Week = { startTime: string; endTime: string }[][]

const MAX_WINDOWS = 4

const toWeek = (hours: WeeklyHour[]): Week =>
  WEEK_DAYS.map((_, day) =>
    hours
      .filter((rule) => rule.dayOfWeek === day)
      .map(({ startTime, endTime }) => ({ startTime, endTime })),
  )

const toHours = (week: Week): WeeklyHour[] =>
  week.flatMap((windows, dayOfWeek) =>
    windows.map((window) => ({ dayOfWeek, ...window })),
  )

/**
 * A cabinet's weekly opening hours.
 *
 * These are the rows the booking engine reads, so what is saved here decides
 * which slots clients are offered. Shown Monday-first for reading; stored with
 * Sunday as 0 like the back end.
 */
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

const WeeklyHoursCard = () => {
  const [week, setWeek] = useState<Week | null>(null)
  const [timezone, setTimezone] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await SpaceAPI.hours()
      setWeek(toWeek(data.hours))
      setTimezone(data.timezone)
    } catch {
      setError('Les horaires n’ont pas pu être chargés.')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = (day: number, fn: (windows: Week[number]) => Week[number]) =>
    setWeek((current) =>
      current
        ? current.map((windows, d) => (d === day ? fn(windows) : windows))
        : current,
    )

  const save = async () => {
    if (!week) return
    setSaving(true)
    setError('')
    try {
      const data = await SpaceAPI.saveHours(toHours(week))
      setWeek(toWeek(data.hours))
      setEditing(false)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Enregistrement impossible.',
      )
    }
    setSaving(false)
  }

  const cancel = () => {
    setEditing(false)
    setError('')
    load()
  }

  return (
    <div className='ep_card ep_hours'>
      <div className='ep_card_head'>
        <h2>Horaires</h2>
        {editing ? (
          <div className='ep_edit_actions'>
            <button
              type='button'
              className='ep_icon_btn'
              onClick={cancel}
              disabled={saving}
              aria-label='Annuler'
            >
              <LuX />
            </button>
            <button
              type='button'
              className='ep_icon_btn is_primary'
              onClick={save}
              disabled={saving}
              aria-label='Enregistrer les horaires'
            >
              <LuCheck />
            </button>
          </div>
        ) : (
          <button
            type='button'
            className='ep_icon_btn'
            onClick={() => setEditing(true)}
            disabled={!week}
            aria-label='Modifier les horaires'
          >
            <LuPencil />
          </button>
        )}
      </div>

      {error && <p className='ep_alert is_error'>{error}</p>}
      {!week && !error && <p className='ep_soon_note'>Chargement…</p>}

      {week && (
        <ul className={editing ? 'ep_hours_edit' : undefined}>
          {DISPLAY_ORDER.map((day) => (
            <li key={day}>
              <span>{WEEK_DAYS[day]}</span>
              {editing ? (
                <div className='ep_hours_windows'>
                  {week[day].map((window, index) => (
                    <div className='ep_hours_window' key={index}>
                      <input
                        type='time'
                        className='ep_input'
                        aria-label={`${WEEK_DAYS[day]} début`}
                        value={window.startTime}
                        onChange={(event) =>
                          update(day, (list) =>
                            list.map((w, i) =>
                              i === index
                                ? { ...w, startTime: event.target.value }
                                : w,
                            ),
                          )
                        }
                      />
                      <input
                        type='time'
                        className='ep_input'
                        aria-label={`${WEEK_DAYS[day]} fin`}
                        value={window.endTime}
                        onChange={(event) =>
                          update(day, (list) =>
                            list.map((w, i) =>
                              i === index
                                ? { ...w, endTime: event.target.value }
                                : w,
                            ),
                          )
                        }
                      />
                      <button
                        type='button'
                        className='ep_icon_btn'
                        aria-label={`Retirer la plage du ${WEEK_DAYS[day]}`}
                        onClick={() =>
                          update(day, (list) =>
                            list.filter((_, i) => i !== index),
                          )
                        }
                      >
                        <LuX />
                      </button>
                    </div>
                  ))}
                  {week[day].length === 0 && (
                    <span className='ep_muted'>Fermé</span>
                  )}
                  {week[day].length < MAX_WINDOWS && (
                    <button
                      type='button'
                      className='ep_hours_add'
                      onClick={() =>
                        update(day, (list) => [
                          ...list,
                          { startTime: '09:00', endTime: '17:00' },
                        ])
                      }
                    >
                      <LuPlus /> Ajouter une plage
                    </button>
                  )}
                </div>
              ) : (
                <span className={week[day].length ? undefined : 'ep_muted'}>
                  {week[day].length
                    ? week[day]
                        .map(
                          (window) => `${window.startTime}–${window.endTime}`,
                        )
                        .join(' · ')
                    : 'Fermé'}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {timezone && (
        <p className='ep_soon_note'>
          Fuseau {timezone}. Les clients ne peuvent réserver que sur ces plages.
        </p>
      )}
    </div>
  )
}

export default WeeklyHoursCard
