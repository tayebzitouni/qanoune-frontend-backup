import React, { useMemo, useState } from 'react'
import {
  LuCalendarDays,
  LuChevronLeft,
  LuChevronRight,
  LuVideo,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import { suitsStatusLabel, suitsStatusTone } from '@/components/Admin/suitsView'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  Notice,
  Skeletons,
} from '@/components/Lv/ui'

export interface AgendaItem {
  kind: 'econsultation' | 'suits'
  id: string
  startAt: string
  endAt: string | null
  status: string
  title: string
  person: { name: string; subtitle: string | null }
  meetLink: string | null
  assignedTo: { id: string; name: string } | null
  details: { label: string; value: string }[]
  link: string
}

/*
 * Days are the team's days, in Algiers time (a fixed +01:00 all year), whatever
 * the zone of the browser: a 09:00 meeting must not slip to the day before for
 * someone travelling.
 */
const OFFSET_MS = 3_600_000
const DAY_MS = 86_400_000

const dayKeyOf = (instant: number): string =>
  new Date(instant + OFFSET_MS).toISOString().slice(0, 10)

const startOfDay = (key: string): number =>
  Date.parse(`${key}T00:00:00.000Z`) - OFFSET_MS

const addDays = (key: string, days: number): string =>
  dayKeyOf(startOfDay(key) + days * DAY_MS)

/** Monday of the week the day belongs to. */
const mondayOf = (key: string): string => {
  const weekday = new Date(startOfDay(key) + OFFSET_MS).getUTCDay()
  return addDays(key, -((weekday + 6) % 7))
}

const timeOf = (iso: string): string =>
  new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(11, 16)

const dayLabel = (key: string, long = false): string =>
  new Date(startOfDay(key) + OFFSET_MS).toLocaleDateString('fr-FR', {
    timeZone: 'UTC',
    weekday: long ? 'long' : 'short',
    day: 'numeric',
    month: long ? 'long' : undefined,
  })

const KIND_LABEL = { econsultation: 'E-Consultation', suits: 'Suits' } as const

const toneOf = (item: AgendaItem) =>
  item.kind === 'suits' ? suitsStatusTone(item.status) : statusTone(item.status)

const labelOf = (item: AgendaItem) =>
  item.kind === 'suits'
    ? suitsStatusLabel(item.status)
    : statusLabel(item.status)

const MeetingsAgenda = ({
  onOpenConsultation,
}: {
  onOpenConsultation: (id: string) => void
}) => {
  const today = dayKeyOf(Date.now())
  const [selected, setSelected] = useState(today)
  const [expanded, setExpanded] = useState<string | null>(null)

  const monday = mondayOf(selected)
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(monday, index)),
    [monday],
  )

  const { data, loading, error } = useAsync(
    () =>
      AdminAPI.get<AgendaItem[]>('meetings-agenda', {
        from: new Date(startOfDay(monday)).toISOString(),
        to: new Date(startOfDay(addDays(monday, 7))).toISOString(),
      }),
    [monday],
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

  return (
    <section aria-label='Agenda des rendez-vous'>
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          aria-label='Semaine précédente'
          onClick={() => setSelected(addDays(selected, -7))}
        >
          <LuChevronLeft />
        </Button>
        <Button
          variant='outline'
          size='sm'
          aria-label='Semaine suivante'
          onClick={() => setSelected(addDays(selected, 7))}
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
        <span className='text-sm text-muted-foreground'>
          Semaine du {dayLabel(days[0], true)} · heure d’Alger
        </span>
      </div>

      <div className='mb-5 grid grid-cols-7 gap-1.5 sm:gap-2'>
        {days.map((key) => {
          const count = byDay.get(key)?.length ?? 0
          const active = key === selected
          return (
            <button
              key={key}
              type='button'
              aria-pressed={active}
              onClick={() => setSelected(key)}
              className={`rounded-xl border px-1 py-2 text-center text-xs transition sm:text-sm ${
                active
                  ? 'border-primary bg-primary text-primary-foreground shadow'
                  : 'border-border bg-card hover:bg-muted/50'
              }`}
            >
              <span className='block font-medium capitalize'>
                {dayLabel(key)}
              </span>
              <span
                className={`mt-0.5 block text-[11px] ${
                  active ? 'opacity-90' : 'text-muted-foreground'
                }`}
              >
                {count ? `${count} rdv` : key === today ? 'Auj.' : '—'}
              </span>
            </button>
          )
        })}
      </div>

      {error && <Notice tone='error'>{error}</Notice>}

      <h2 className='mb-3 text-lg font-semibold capitalize'>
        {dayLabel(selected, true)}
      </h2>

      {loading && !data ? (
        <Skeletons count={3} />
      ) : items.length ? (
        <ul className='space-y-3'>
          {items.map((item) => {
            const open = expanded === `${item.kind}:${item.id}`
            return (
              <li
                key={`${item.kind}:${item.id}`}
                className='rounded-2xl border border-border bg-card p-4 shadow-card'
              >
                <div className='flex flex-wrap items-start gap-x-4 gap-y-3'>
                  <div className='w-24 shrink-0'>
                    <p className='text-lg font-semibold tabular-nums'>
                      {timeOf(item.startAt)}
                    </p>
                    {item.endAt && (
                      <p className='text-xs text-muted-foreground'>
                        jusqu’à {timeOf(item.endAt)}
                      </p>
                    )}
                  </div>

                  <div className='min-w-0 flex-1'>
                    <div className='mb-1 flex flex-wrap items-center gap-2'>
                      <Badge tone={item.kind === 'suits' ? 'warn' : 'info'}>
                        {KIND_LABEL[item.kind]}
                      </Badge>
                      <Badge tone={toneOf(item)}>{labelOf(item)}</Badge>
                    </div>
                    <p className='font-medium'>{item.person.name}</p>
                    <p className='text-sm text-muted-foreground'>
                      {item.title}
                      {item.person.subtitle ? ` · ${item.person.subtitle}` : ''}
                    </p>
                    <p className='mt-1 text-xs text-muted-foreground'>
                      Assigné à :{' '}
                      <span className='text-foreground'>
                        {item.assignedTo?.name ?? 'non assigné'}
                      </span>
                    </p>
                  </div>

                  <div className='flex flex-wrap items-center gap-1.5'>
                    {item.meetLink ? (
                      <ButtonLink href={item.meetLink} external size='sm'>
                        <LuVideo /> Rejoindre
                      </ButtonLink>
                    ) : (
                      <span className='text-xs text-muted-foreground'>
                        Lien Meet non disponible
                      </span>
                    )}
                    {item.details.length > 0 && (
                      <Button
                        size='sm'
                        variant='outline'
                        aria-expanded={open}
                        onClick={() =>
                          setExpanded(open ? null : `${item.kind}:${item.id}`)
                        }
                      >
                        {open ? 'Masquer' : 'Réservation'}
                      </Button>
                    )}
                    {item.kind === 'econsultation' ? (
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => onOpenConsultation(item.id)}
                      >
                        Détails
                      </Button>
                    ) : (
                      <ButtonLink href={item.link} size='sm' variant='outline'>
                        Ouvrir la demande
                      </ButtonLink>
                    )}
                  </div>
                </div>

                {open && (
                  <dl className='mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2'>
                    {item.details.map((detail) => (
                      <div key={detail.label}>
                        <dt className='text-xs text-muted-foreground'>
                          {detail.label}
                        </dt>
                        <dd className='whitespace-pre-line'>{detail.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            )
          })}
        </ul>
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
