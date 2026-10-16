import React, { useEffect, useState } from 'react'
import { LuPlus, LuTrash2 } from 'react-icons/lu'

import { WeeklyHour, WeeklyHours } from '@/api/space.api'

import { Button, INPUT, Notice, Skeletons } from './ui'

/*
 * One week of opening windows, edited in place. Used for the Qanoune team's
 * diary (admin) and for a cabinet's own availability: both are the rows the slot
 * engine reads, so saving changes what the booking page offers.
 */

type Window = { startTime: string; endTime: string }

/** Monday first, as the platform's week runs; values are Date#getDay(). */
const DAYS: [number, string][] = [
  [1, 'Lundi'],
  [2, 'Mardi'],
  [3, 'Mercredi'],
  [4, 'Jeudi'],
  [5, 'Vendredi'],
  [6, 'Samedi'],
  [0, 'Dimanche'],
]

const toWeek = (hours: WeeklyHour[]): Window[][] => {
  const week: Window[][] = Array.from({ length: 7 }, () => [])
  hours.forEach((hour) => {
    week[hour.dayOfWeek]?.push({
      startTime: hour.startTime.slice(0, 5),
      endTime: hour.endTime.slice(0, 5),
    })
  })
  return week.map((windows) =>
    [...windows].sort((a, b) => a.startTime.localeCompare(b.startTime)),
  )
}

const toPayload = (week: Window[][]): WeeklyHour[] =>
  week.flatMap((windows, dayOfWeek) =>
    windows.map((window) => ({ dayOfWeek, ...window })),
  )

const WeekEditor = ({
  load,
  save,
  savedMessage,
}: {
  load: () => Promise<WeeklyHours>
  save: (hours: WeeklyHour[]) => Promise<WeeklyHours>
  savedMessage: string
}) => {
  const [week, setWeek] = useState<Window[][] | null>(null)
  const [timezone, setTimezone] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    load()
      .then((data) => {
        if (!current) return
        setWeek(toWeek(data.hours))
        setTimezone(data.timezone)
      })
      .catch((e: Error) => {
        if (current)
          setError(e.message || 'Les horaires n’ont pas pu être chargés.')
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = (day: number, change: (windows: Window[]) => Window[]) => {
    setSaved(false)
    setWeek((current) =>
      current
        ? current.map((windows, index) =>
            index === day ? change(windows) : windows,
          )
        : current,
    )
  }

  const submit = async () => {
    if (!week) return
    setSaving(true)
    setError('')
    try {
      const data = await save(toPayload(week))
      setWeek(toWeek(data.hours))
      setSaved(true)
    } catch (e) {
      setError(
        (e as Error).message || 'Les horaires n’ont pas pu être enregistrés.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {error && <Notice tone='error'>{error}</Notice>}
      {saved && <Notice tone='success'>{savedMessage}</Notice>}

      {!week ? (
        !error && <Skeletons count={4} />
      ) : (
        <>
          <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {DAYS.map(([day, label]) => (
              <section
                key={day}
                className='qanoune-form border border-border p-4 shadow-card'
              >
                <div className='flex items-center justify-between'>
                  <h2 className='font-semibold text-primary-deep'>{label}</h2>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='rounded-md'
                    onClick={() =>
                      update(day, (windows) => [
                        ...windows,
                        { startTime: '09:00', endTime: '17:00' },
                      ])
                    }
                  >
                    <LuPlus /> Plage
                  </Button>
                </div>

                {week[day].length ? (
                  <ul className='mt-3 space-y-2'>
                    {week[day].map((window, index) => (
                      // eslint-disable-next-line react/no-array-index-key
                      <li
                        key={index}
                        className='grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2'
                      >
                        <input
                          aria-label={`${label} début`}
                          type='time'
                          className={INPUT}
                          value={window.startTime}
                          onChange={(event) =>
                            update(day, (windows) =>
                              windows.map((item, i) =>
                                i === index
                                  ? { ...item, startTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <span className='text-muted-foreground'>–</span>
                        <input
                          aria-label={`${label} fin`}
                          type='time'
                          className={INPUT}
                          value={window.endTime}
                          onChange={(event) =>
                            update(day, (windows) =>
                              windows.map((item, i) =>
                                i === index
                                  ? { ...item, endTime: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <Button
                          variant='ghost'
                          className='h-9 w-9 rounded-md p-0'
                          aria-label='Supprimer la plage'
                          onClick={() =>
                            update(day, (windows) =>
                              windows.filter((_, i) => i !== index),
                            )
                          }
                        >
                          <LuTrash2 />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='mt-3 text-sm text-muted-foreground'>
                    Fermé — aucune plage.
                  </p>
                )}
              </section>
            ))}
          </div>

          <div className='mt-6 flex flex-wrap items-center gap-3'>
            <Button disabled={saving} onClick={submit}>
              {saving ? 'Enregistrement…' : 'Enregistrer les horaires'}
            </Button>
            {timezone && (
              <span className='text-xs text-muted-foreground'>
                Fuseau horaire : {timezone}
              </span>
            )}
          </div>
        </>
      )}
    </>
  )
}

export default WeekEditor
