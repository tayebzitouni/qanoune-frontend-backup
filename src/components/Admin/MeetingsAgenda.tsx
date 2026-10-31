import React, { useEffect, useMemo, useState } from 'react'
import {
  LuCalendarDays,
  LuChevronLeft,
  LuChevronRight,
  LuSearch,
  LuX,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import useAsync from '@/components/Admin/useAsync'
import {
  Button,
  EmptyState,
  INPUT,
  Notice,
  Skeletons,
} from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'

import MeetingList from './MeetingList'
import {
  addDays,
  addMonths,
  AgendaItem,
  dayKeyOf,
  dayLabel,
  firstOfMonth,
  isClosed,
  matchesPerson,
  mondayOf,
  monthGrid,
  monthLabel,
  monthStats,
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
  const [kind, setKind] = useState<'' | AgendaItem['kind']>('')
  const [text, setText] = useState('')
  const [term, setTerm] = useState('')
  const { session } = useSession()
  // "Moi": the administrator signed in, who owns the platform.
  const me = session?.accountType === 'ADMIN' ? session.accountId : null

  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(text.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [text])

  const monday = mondayOf(selected)
  const grid = useMemo(() => monthGrid(selected), [selected])
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(monday, index)),
    [monday],
  )

  // Both views read the month's six weeks, so the figures are always the month's.
  const first = grid[0]
  const count = 42

  const { data, loading, error, reload } = useAsync(
    () =>
      AdminAPI.get<AgendaItem[]>(endpoint, {
        ...rangeFor(first, count),
        member: member || undefined,
      }),
    [endpoint, first, count, member],
  )

  // An administrator's name search goes to the server (every date); a team member's
  // only narrows the month already loaded.
  const searching = Boolean(members) && term.length >= 2
  const found = useAsync(
    () =>
      AdminAPI.get<AgendaItem[]>(`${endpoint}/search`, {
        q: term,
        kind: kind || undefined,
        member: member || undefined,
      }),
    [endpoint, term, kind, member],
    searching,
  )

  const monthItems = useMemo(
    () =>
      (data ?? []).filter(
        (item) => members || !text.trim() || matchesPerson(item, text),
      ),
    [data, members, text],
  )
  const stats = useMemo(
    () => monthStats(monthItems, selected),
    [monthItems, selected],
  )
  const shown = useMemo(
    () => monthItems.filter((item) => !kind || item.kind === kind),
    [monthItems, kind],
  )

  const byDay = useMemo(() => {
    const groups = new Map<string, AgendaItem[]>()
    shown.forEach((item) => {
      const key = dayKeyOf(Date.parse(item.startAt))
      groups.set(key, [...(groups.get(key) ?? []), item])
    })
    return groups
  }, [shown])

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
      <div className='mb-5 rounded-2xl border border-border bg-card p-4 shadow-card'>
        <p className='mb-3 text-sm font-semibold'>
          Rendez-vous de{' '}
          <span className='capitalize'>{monthLabel(selected)}</span>
        </p>
        <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
          {(
            [
              ['Rendez-vous', stats.total],
              ['E-Consultations', stats.econsultation],
              ['Suits', stats.suits],
              ['Annulés', stats.cancelled],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className='rounded-xl border border-border bg-background px-3 py-2 text-center'
            >
              <p className='text-xl font-semibold tabular-nums'>{value}</p>
              <p className='text-xs text-muted-foreground'>{label}</p>
            </div>
          ))}
        </div>
        {stats.byMember.length > 0 && (
          <div className='mt-3 flex flex-wrap items-center gap-2 text-xs'>
            <span className='text-muted-foreground'>Par membre :</span>
            {stats.byMember.map((entry) => (
              <span
                key={entry.name}
                className='rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary-deep'
              >
                {entry.name} · {entry.count}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <label className='relative min-w-[14rem] flex-1 sm:max-w-sm'>
          <span className='sr-only'>Rechercher un client ou un cabinet</span>
          <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            className={`${INPUT} pl-9`}
            placeholder='Client ou cabinet…'
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <select
          aria-label='Filtrer par type de rendez-vous'
          className='h-10 rounded-md border border-input bg-background px-3 text-sm'
          value={kind}
          onChange={(event) => setKind(event.target.value as typeof kind)}
        >
          <option value=''>Tous les types</option>
          <option value='econsultation'>E-Consultations</option>
          <option value='suits'>Rendez-vous Suits</option>
        </select>
        {members && (
          <select
            aria-label='Filtrer par membre'
            className='h-10 rounded-md border border-input bg-background px-3 text-sm'
            value={member}
            onChange={(event) => setMember(event.target.value)}
          >
            <option value=''>Tous les membres</option>
            {me && !members.some((entry) => entry.accountId === me) && (
              <option value={me}>Moi (propriétaire)</option>
            )}
            {members.map((entry) => (
              <option key={entry.id} value={entry.accountId}>
                {entry.accountId === me ? `Moi (${entry.name})` : entry.name}
              </option>
            ))}
          </select>
        )}
        {(text || kind || member) && (
          <Button
            size='sm'
            variant='ghost'
            onClick={() => {
              setText('')
              setKind('')
              setMember('')
            }}
          >
            <LuX /> Effacer les filtres
          </Button>
        )}
      </div>

      {searching ? (
        <>
          <h2 className='mb-3 text-lg font-semibold'>
            Résultats pour « {term} »
            {found.data ? ` (${found.data.length})` : ''}
          </h2>
          {found.error && <Notice tone='error'>{found.error}</Notice>}
          {found.loading && !found.data ? (
            <Skeletons count={3} />
          ) : found.data?.length ? (
            <MeetingList
              items={found.data}
              members={members}
              showDate
              onOpenConsultation={onOpenConsultation}
              onChanged={found.reload}
            />
          ) : (
            <EmptyState icon={<LuSearch />} title='Aucun rendez-vous trouvé'>
              Aucun client ni cabinet ne correspond à « {term} » avec ces
              filtres.
            </EmptyState>
          )}
        </>
      ) : (
        <>
          <div className='mb-4 flex flex-wrap items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              aria-label={
                view === 'mois' ? 'Mois précédent' : 'Semaine précédente'
              }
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
            <EmptyState
              icon={<LuCalendarDays />}
              title='Aucun rendez-vous ce jour'
            >
              Les E-Consultations et les rendez-vous Suits de la journée
              apparaîtront ici.
            </EmptyState>
          )}
        </>
      )}
    </section>
  )
}

export default MeetingsAgenda
