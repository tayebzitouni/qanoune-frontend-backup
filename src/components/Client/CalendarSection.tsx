import React, { useMemo, useState } from 'react'
import { LuCalendar, LuChevronLeft, LuChevronRight } from 'react-icons/lu'

import { SpaceAppointment } from '@/api/space.api'
import { AppointmentCard } from '@/components/Client/AppointmentsSection'
import {
  CalendarDay,
  dayKey,
  groupByDay,
  isInactive,
  Mark,
  markOf,
  monthTitle,
  monthWeeks,
  past,
  shiftMonth,
  toSchedule,
  upcoming,
} from '@/components/Client/calendarModel'
import { Button, ButtonLink, Card, EmptyState, cx } from '@/components/Lv/ui'
import { timeOf } from '@/components/Space/parts'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const MARK_CLASS: Record<Mark, string> = {
  confirmed: 'bg-primary',
  completed: 'bg-success',
  pending: 'bg-gold',
  off: 'bg-muted-foreground/40',
}

const LEGEND: [Mark, string][] = [
  ['confirmed', 'Confirmé'],
  ['completed', 'Terminé'],
  ['pending', 'En attente'],
  ['off', 'Annulé'],
]

type Props = {
  appointments: SpaceAppointment[]
  cancelling: string
  onOpen: (appointmentId: string) => void
  onCancel: (appointment: SpaceAppointment) => void
  /** Where "Réserver une consultation" leads (inside the space when covered). */
  bookHref?: string
}

const dayTitle = (key: string): string => {
  const [year, month, day] = key.split('-').map(Number)
  const title = new Date(year, month - 1, day).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return title.charAt(0).toUpperCase() + title.slice(1)
}

/**
 * The client's calendar: a month at a glance and the day behind each cell.
 *
 * It draws exactly the appointments the list draws — the back end's reading of the
 * space — so a booking, a change of time or a cancellation shows here as soon as
 * the space reloads, with no second record to keep in step. A cancelled booking
 * stays on its day, greyed and struck through, because it is part of what
 * happened; it no longer offers a Meet room or any action but its details.
 */
const CalendarSection = ({
  appointments,
  cancelling,
  onOpen,
  onCancel,
  bookHref = '/reservation?offer=subscription',
}: Props) => {
  const today = new Date()
  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  })
  const [selected, setSelected] = useState(dayKey(today))

  const byDay = useMemo(() => groupByDay(appointments), [appointments])
  const weeks = useMemo(
    () => monthWeeks(view.year, view.month),
    [view.year, view.month],
  )
  const coming = useMemo(() => upcoming(appointments), [appointments])
  const gone = useMemo(() => past(appointments), [appointments])
  const waiting = useMemo(() => toSchedule(appointments), [appointments])

  const todayKey = dayKey(today)
  const onSelectedDay = byDay.get(selected) ?? []

  const goTo = (by: number) => setView((v) => shiftMonth(v.year, v.month, by))
  const backToToday = () => {
    setView({ year: today.getFullYear(), month: today.getMonth() })
    setSelected(todayKey)
  }

  const nothingAtAll =
    !appointments.some((item) => item.startAt) && waiting.length === 0

  if (nothingAtAll) {
    return (
      <EmptyState icon={<LuCalendar />} title='Votre calendrier est vide'>
        Vos rendez-vous apparaîtront ici dès votre première réservation.
        <div className='mt-4'>
          <ButtonLink href={bookHref}>Réserver une consultation</ButtonLink>
        </div>
      </EmptyState>
    )
  }

  const cell = (day: CalendarDay) => {
    const items = byDay.get(day.key) ?? []
    const isSelected = day.key === selected
    const marks = items.slice(0, 3)
    return (
      <button
        key={day.key}
        type='button'
        onClick={() => {
          setSelected(day.key)
          // A day from the neighbouring month opens that month.
          if (!day.inMonth) {
            setView({
              year: day.date.getFullYear(),
              month: day.date.getMonth(),
            })
          }
        }}
        aria-pressed={isSelected}
        aria-label={`${dayTitle(day.key)}${
          items.length ? `, ${items.length} rendez-vous` : ', aucun rendez-vous'
        }`}
        className={cx(
          'flex min-h-[3.4rem] flex-col items-center gap-1 rounded-xl border p-1 text-sm transition-colors sm:min-h-[5.6rem] sm:items-start sm:p-2',
          isSelected
            ? 'border-primary bg-primary-soft'
            : 'border-transparent hover:bg-muted',
          day.key === todayKey && !isSelected && 'border-primary/40',
          !day.inMonth && 'text-muted-foreground/60',
        )}
      >
        <span
          className={cx(
            'font-medium',
            day.key === todayKey &&
              'grid size-6 place-items-center rounded-full bg-primary text-xs text-primary-foreground',
          )}
        >
          {day.date.getDate()}
        </span>
        <span className='flex gap-1 sm:hidden' aria-hidden='true'>
          {marks.map((item) => (
            <span
              key={item.id}
              className={cx(
                'size-1.5 rounded-full',
                MARK_CLASS[markOf(item.status)],
              )}
            />
          ))}
        </span>
        <span
          className='hidden w-full flex-col gap-1 sm:flex'
          aria-hidden='true'
        >
          {marks.slice(0, 2).map((item) => (
            <span
              key={item.id}
              className={cx(
                'flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[0.68rem] leading-tight',
                isInactive(item.status)
                  ? 'bg-muted text-muted-foreground line-through'
                  : 'bg-primary/10 text-primary-deep',
              )}
            >
              <span
                className={cx(
                  'size-1.5 shrink-0 rounded-full',
                  MARK_CLASS[markOf(item.status)],
                )}
              />
              <span className='truncate'>
                {timeOf(item.startAt, item.timezone)}{' '}
                {item.consultationType ?? 'Consultation'}
              </span>
            </span>
          ))}
          {items.length > 2 && (
            <span className='px-1.5 text-[0.68rem] text-muted-foreground'>
              +{items.length - 2} autre{items.length - 2 > 1 ? 's' : ''}
            </span>
          )}
        </span>
      </button>
    )
  }

  const list = (items: SpaceAppointment[]) => (
    <div className='space-y-3'>
      {items.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          cancelling={cancelling}
          onOpen={onOpen}
          onCancel={onCancel}
        />
      ))}
    </div>
  )

  return (
    <div className='space-y-6'>
      {waiting.length > 0 && (
        <div>
          <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
            À planifier
          </h3>
          {list(waiting)}
        </div>
      )}

      <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]'>
        <Card
          title={monthTitle(view.year, view.month)}
          action={
            <div className='flex items-center gap-1'>
              <Button
                size='sm'
                variant='outline'
                aria-label='Mois précédent'
                onClick={() => goTo(-1)}
              >
                <LuChevronLeft />
              </Button>
              <Button size='sm' variant='outline' onClick={backToToday}>
                Aujourd’hui
              </Button>
              <Button
                size='sm'
                variant='outline'
                aria-label='Mois suivant'
                onClick={() => goTo(1)}
              >
                <LuChevronRight />
              </Button>
            </div>
          }
        >
          <div className='grid grid-cols-7 gap-1 text-center text-[0.7rem] font-medium uppercase text-muted-foreground sm:text-xs'>
            {WEEKDAYS.map((name) => (
              <span key={name} className='py-1'>
                {name}
              </span>
            ))}
          </div>
          <div className='mt-1 grid grid-cols-7 gap-1'>
            {weeks.flat().map(cell)}
          </div>
          <ul className='mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground'>
            {LEGEND.map(([mark, label]) => (
              <li key={mark} className='flex items-center gap-1.5'>
                <span className={cx('size-2 rounded-full', MARK_CLASS[mark])} />
                {label}
              </li>
            ))}
          </ul>
          {appointments.some((item) => item.timezone === 'Africa/Algiers') && (
            <p className='mt-2 text-xs text-muted-foreground'>
              Heures indiquées à l’heure d’Alger, comme dans vos e-mails.
            </p>
          )}
        </Card>

        <Card title={dayTitle(selected)} className='self-start'>
          {onSelectedDay.length ? (
            list(onSelectedDay)
          ) : (
            <p className='text-sm text-muted-foreground'>
              Aucun rendez-vous ce jour.
            </p>
          )}
        </Card>
      </div>

      <div>
        <h3 className='mb-3 text-sm font-semibold text-primary-deep'>
          À venir
        </h3>
        {coming.length ? (
          list(coming.slice(0, 5))
        ) : (
          <p className='text-sm text-muted-foreground'>
            Aucun rendez-vous à venir.
          </p>
        )}
        {coming.length > 5 && (
          <p className='mt-2 text-xs text-muted-foreground'>
            + {coming.length - 5} autre{coming.length - 5 > 1 ? 's' : ''} :
            voyez le mois concerné dans le calendrier.
          </p>
        )}
      </div>

      {gone.length > 0 && (
        <details className='rounded-2xl border border-border bg-card p-4'>
          <summary className='cursor-pointer text-sm font-semibold text-primary-deep'>
            Passés et annulés ({gone.length})
          </summary>
          <div className='mt-3'>{list(gone.slice(0, 20))}</div>
        </details>
      )}
    </div>
  )
}

export default CalendarSection
