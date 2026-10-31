import React, { useMemo, useState } from 'react'
import { LuCalendarDays, LuChevronLeft, LuChevronRight } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import useAsync from '@/components/Admin/useAsync'
import { Button, EmptyState, Notice, Skeletons } from '@/components/Lv/ui'

import MeetingList from './MeetingList'
import {
  addDays,
  addMonths,
  AgendaItem,
  dayKeyOf,
  dayLabel,
  firstOfMonth,
  isClosed,
  mondayOf,
  monthGrid,
  monthLabel,
  rangeFor,
  TeamMemberView,
} from './meetingsView'

type View = 'mois' | 'semaine'

/**
 * The calendar of the team's meetings, E-Consultations and Suits together.
 *
 * The month view shows every day with how many meetings it holds, by kind; a day
 * opens its meetings below. The week view is the same data, one week at a time.
 * An administrator sees every meeting (and can narrow to one member); a team
 * member's calendar is fed by their own endpoint and holds only their meetings.
 * Days are in Algiers time.
 */
const MeetingsAgenda = ({
  endpoint,
  members,
  onOpenConsultation,
}: {
  endpoint: string
  /** Present for an administrator: filter and reassign by member. */
  members?: TeamMemberView[]
  onOpenConsultation?: (id: string) => void
}) => {
  const today = dayKeyOf(Date.now())
  const [view, setView] = useState<View>('mois')
  const [selected, setSelected] = useState(today)
  const [member, setMember] = useState('')

  const monday = mondayOf(selected)
  const grid = useMemo(() => monthGrid(selected), [selected])
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(monday, index)),
    [monday],
  )

  const first = view === 'mois' ? grid[0] : monday
  const count = view === 'mois' ? 42 : 7

  const { data, loading, error, reload } = useAsync(
    () =>
      AdminAPI.get<AgendaItem[]>(endpoint, {
        ...rangeFor(first, count),
        member: member || undefined,
      }),
    [endpoint, first, count, member],
  )

  const byDay = useMemo(() => {
    const groups = new Map<string, AgendaItem[]>()
    ;(data ?? []).forEach((item) => {
      const key = dayKeyOf(Date.parse(item.startAt))
      groups.set(key, [...(groups.get(key) ?? []), item])
    })
    return groups
  }, [data])

  const items = byDay.get(selected) ?? []
  const move = (direction: 1 | -1) =>
    setSelected(
      view === 'mois'
        ? addMonths(firstOfMonth(selected), direction)
        : addDays(selected, 7 * direction),
    )

  const counts = (key: string) => {
    const open = (byDay.get(key) ?? []).filter((item) => !isClosed(item))
    return {
      total: open.length,
      econsultation: open.filter((item) => item.kind === 'econsultation')
        .length,
      suits: open.filter((item) => item.kind === 'suits').length,
    }
  }

  const dayButton = (key: string, compact: boolean) => {
    const c = counts(key)
    const active = key === selected
    const outside = view === 'mois' && key.slice(0, 7) !== selected.slice(0, 7)
    return (
      <button
        key={key}
        type='button'
        aria-pressed={active}
        aria-label={`${dayLabel(key, true)} : ${c.total} rendez-vous`}
        onClick={() => setSelected(key)}
        className={`flex flex-col items-center rounded-xl border px-1 py-1.5 text-center transition ${
          compact ? 'min-h-[3.75rem] sm:min-h-[5.5rem]' : 'min-h-[4rem]'
        } ${
          active
            ? 'border-primary bg-primary text-primary-foreground shadow'
            : key === today
              ? 'border-primary/60 bg-primary-soft'
              : 'border-border bg-card hover:bg-muted/50'
        } ${outside && !active ? 'opacity-45' : ''}`}
      >
        <span className='text-sm font-medium tabular-nums'>
          {view === 'mois' ? Number(key.slice(8)) : dayLabel(key)}
        </span>
        {c.total > 0 && (
          <span className='mt-1 flex flex-wrap items-center justify-center gap-1'>
            {c.econsultation > 0 && (
              <span
                title={`${c.econsultation} E-Consultation`}
                className={`rounded-full px-1.5 text-[10px] font-semibold leading-4 ${
                  active
                    ? 'bg-primary-foreground/20'
                    : 'bg-primary/10 text-primary-deep'
                }`}
              >
                <span className='hidden sm:inline'>E-C </span>
                {c.econsultation}
              </span>
            )}
            {c.suits > 0 && (
              <span
                title={`${c.suits} Suits`}
                className={`rounded-full px-1.5 text-[10px] font-semibold leading-4 ${
                  active
                    ? 'bg-primary-foreground/20'
                    : 'bg-gold/25 text-gold-foreground'
                }`}
              >
                <span className='hidden sm:inline'>Suits </span>
                {c.suits}
              </span>
            )}
          </span>
        )}
      </button>
    )
  }

  const label =
    view === 'mois'
      ? monthLabel(selected)
      : `Semaine du ${dayLabel(days[0], true)}`

  return (
    <section aria-label='Calendrier des rendez-vous'>
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          aria-label={view === 'mois' ? 'Mois précédent' : 'Semaine précédente'}
          onClick={() => move(-1)}
        >
          <LuChevronLeft />
        </Button>
        <Button
          variant='outline'
          size='sm'
          aria-label={view === 'mois' ? 'Mois suivant' : 'Semaine suivante'}
          onClick={() => move(1)}
        >
          <LuChevronRight />
        </Button>
        <Button
          variant='outline'
          size='sm'
          disabled={selected === today}
          onClick={() => setSelected(today)}
        >
          Aujourd’hui
        </Button>
        <span className='text-base font-semibold capitalize'>{label}</span>
        <span className='text-xs text-muted-foreground'>heure d’Alger</span>
        <div className='ml-auto flex flex-wrap items-center gap-2'>
          {members && (
            <select
              aria-label='Filtrer par membre'
              className='h-8 rounded-full border border-input bg-background px-3 text-xs'
              value={member}
              onChange={(event) => setMember(event.target.value)}
            >
              <option value=''>Tous les membres</option>
              {members.map((entry) => (
                <option key={entry.id} value={entry.accountId}>
                  {entry.name}
                </option>
              ))}
            </select>
          )}
          {(['mois', 'semaine'] as const).map((value) => (
            <Button
              key={value}
              size='sm'
              variant={view === value ? 'primary' : 'outline'}
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {value === 'mois' ? 'Mois' : 'Semaine'}
            </Button>
          ))}
        </div>
      </div>

      {view === 'mois' && (
        <div className='mb-1 grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground sm:gap-2'>
          {grid.slice(0, 7).map((key) => (
            <span key={key} className='capitalize'>
              {dayLabel(key).split(' ')[0]}
            </span>
          ))}
        </div>
      )}
      <div className='mb-5 grid grid-cols-7 gap-1.5 sm:gap-2'>
        {(view === 'mois' ? grid : days).map((key) =>
          dayButton(key, view === 'mois'),
        )}
      </div>
      {error && <Notice tone='error'>{error}</Notice>}

      <h2 className='mb-3 text-lg font-semibold capitalize'>
        {dayLabel(selected, true)}
      </h2>

      {loading && !data ? (
        <Skeletons count={3} />
      ) : items.length ? (
        <MeetingList
          items={items}
          members={members}
          onOpenConsultation={onOpenConsultation}
          onChanged={reload}
        />
      ) : (
        <EmptyState icon={<LuCalendarDays />} title='Aucun rendez-vous ce jour'>
          Les E-Consultations et les rendez-vous Suits de la journée
          apparaîtront ici.
        </EmptyState>
      )}
    </section>
  )
}

export default MeetingsAgenda
