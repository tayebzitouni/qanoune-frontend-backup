import React, { useMemo, useState } from 'react'
import { LuCalendarCheck, LuVideo } from 'react-icons/lu'

import { Appointment } from '@/api/models/booking'
import { SuitsApplication } from '@/api/suits.api'
import { suitsStatusLabel, suitsStatusTone } from '@/components/Admin/suitsView'
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  INPUT,
  Pills,
  SearchField,
  Skeletons,
} from '@/components/Lv/ui'
import { statusLabel } from '@/components/Space/format'
import MeetLinkLine from '@/components/Space/MeetLinkLine'
import { DateTile, StatusBadge, timeOf } from '@/components/Space/parts'

const INACTIVE = ['cancelled', 'expired', 'payment_failed']
/** A refused Suits request is kept out of « À venir ». */
const SUITS_INACTIVE = ['refused']
const ALGIERS = 'Africa/Algiers'

const WHEN = [
  ['coming', 'À venir'],
  ['past', 'Passés'],
  ['all', 'Tous'],
] as const

type When = (typeof WHEN)[number][0]

const STATUSES = [
  'confirmed',
  'completed',
  'pending_payment',
  'cancelled',
  'refunded',
  'expired',
  'payment_failed',
]

const clientName = (appointment: Appointment): string =>
  [appointment.clientAccount?.firstName, appointment.clientAccount?.lastName]
    .filter(Boolean)
    .join(' ') || 'Client Qanoune'

/** True when the cabinet has a Suits study slot to show in the agenda. */
export const suitsHasMeeting = (
  suits: SuitsApplication | null | undefined,
): suits is SuitsApplication => Boolean(suits?.meetingAt)

export const suitsIsComing = (
  suits: SuitsApplication,
  now = Date.now(),
): boolean =>
  new Date(suits.meetingAt as string).getTime() >= now &&
  !SUITS_INACTIVE.includes(suits.status)

export const suitsIsPast = (
  suits: SuitsApplication,
  now = Date.now(),
): boolean => new Date(suits.meetingAt as string).getTime() < now

export const suitsMatchesSearch = (
  suits: SuitsApplication,
  needle: string,
): boolean => {
  if (!needle) return true
  return `suits rendez-vous d'étude équipe qanoune ${suits.status}`
    .toLowerCase()
    .includes(needle)
}

type Props = {
  appointments: Appointment[]
  /** The cabinet's Suits upgrade meeting, when one exists. */
  suits?: SuitsApplication | null
  loading: boolean
  onOpen: (appointmentId: string) => void
}

/**
 * The cabinet's agenda: every consultation booked with it, plus the Suits study
 * meeting with the Qanoune team when the cabinet has booked one. Searchable by
 * client or subject, filterable by period and status; consultations open the
 * shared panel (notes, summary, payment, invoice). Suits opens Meet directly.
 */
const AgendaSection = ({
  appointments,
  suits = null,
  loading,
  onOpen,
}: Props) => {
  const [when, setWhen] = useState<When>('coming')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')

  const showSuits =
    suitsHasMeeting(suits) &&
    // Appointment status filter does not apply to Suits.
    !status &&
    suitsMatchesSearch(suits, search.trim().toLowerCase()) &&
    (when === 'all' ||
      (when === 'coming' && suitsIsComing(suits)) ||
      (when === 'past' && suitsIsPast(suits)))

  const counts = useMemo(() => {
    const now = Date.now()
    const aptComing = appointments.filter(
      (item) =>
        new Date(item.endAt).getTime() >= now &&
        !INACTIVE.includes(item.status),
    ).length
    const aptPast = appointments.filter(
      (item) => new Date(item.endAt).getTime() < now,
    ).length
    const suitsComing =
      suitsHasMeeting(suits) && suitsIsComing(suits, now) ? 1 : 0
    const suitsPast = suitsHasMeeting(suits) && suitsIsPast(suits, now) ? 1 : 0
    const suitsAll = suitsHasMeeting(suits) ? 1 : 0
    return {
      coming: aptComing + suitsComing,
      past: aptPast + suitsPast,
      all: appointments.length + suitsAll,
    }
  }, [appointments, suits])

  const visible = useMemo(() => {
    const now = Date.now()
    const needle = search.trim().toLowerCase()
    const sorted = [...appointments].sort(
      (left, right) =>
        new Date(right.startAt).getTime() - new Date(left.startAt).getTime(),
    )
    const byPeriod = sorted.filter((item) => {
      if (when === 'coming') {
        return (
          new Date(item.endAt).getTime() >= now &&
          !INACTIVE.includes(item.status)
        )
      }
      if (when === 'past') return new Date(item.endAt).getTime() < now
      return true
    })
    const filtered = byPeriod.filter((item) => {
      if (status && item.status !== status) return false
      return (
        !needle ||
        `${clientName(item)} ${item.subject ?? ''} ${item.consultationType?.name ?? ''}`
          .toLowerCase()
          .includes(needle)
      )
    })
    // The next one first when looking ahead; the latest first otherwise.
    return when === 'coming' ? filtered.reverse() : filtered
  }, [appointments, when, status, search])

  const empty = !visible.length && !showSuits

  return (
    <>
      <div className='mb-4 space-y-3'>
        <Pills<When>
          label='Période'
          value={when}
          onChange={setWhen}
          options={WHEN.map(([value, label]) => ({
            value,
            label,
            count: counts[value],
          }))}
        />
        <div className='grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]'>
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder='Client, objet ou type de consultation'
          />
          <label>
            <span className='sr-only'>Statut</span>
            <select
              className={INPUT}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value=''>Tous les statuts</option>
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <Skeletons count={4} />
      ) : empty ? (
        <EmptyState icon={<LuCalendarCheck />} title='Aucun rendez-vous'>
          {search || status
            ? 'Aucun rendez-vous ne correspond à cette recherche.'
            : when === 'coming'
              ? 'Les prochaines réservations apparaîtront automatiquement ici.'
              : 'Aucun rendez-vous dans cette liste.'}
        </EmptyState>
      ) : (
        <div className='space-y-3'>
          {showSuits && suits && (
            <article
              data-testid='suits-agenda-row'
              className='flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'
            >
              <DateTile iso={suits.meetingAt} timezone={ALGIERS} />
              <div className='min-w-0 flex-1'>
                <div className='mb-1 flex flex-wrap items-center gap-2'>
                  <Badge tone='info'>Suits</Badge>
                  <h3 className='truncate text-sm font-semibold text-primary-deep'>
                    Rendez-vous Suits
                  </h3>
                </div>
                <p className='truncate text-sm text-muted-foreground'>
                  {timeOf(suits.meetingAt, ALGIERS)} · Étude avec l’équipe
                  Qanoune
                </p>
                {suitsIsComing(suits) && (
                  <p className='mt-1 text-xs text-muted-foreground'>
                    Un rappel vous sera envoyé 24 h et 1 h avant.
                  </p>
                )}
              </div>
              <Badge tone={suitsStatusTone(suits.status)}>
                {suitsStatusLabel(suits.status)}
              </Badge>
              <div className='flex flex-wrap gap-2'>
                {suits.meetingLink ? (
                  <ButtonLink
                    size='sm'
                    variant='outline'
                    external
                    href={suits.meetingLink}
                  >
                    <LuVideo /> Visio
                  </ButtonLink>
                ) : (
                  <span className='text-xs text-muted-foreground'>
                    Lien Meet à venir
                  </span>
                )}
              </div>
              {suits.meetingLink ? (
                <MeetLinkLine className='basis-full' link={suits.meetingLink} />
              ) : null}
            </article>
          )}
          {visible.map((appointment) => (
            <article
              key={appointment.id}
              className='flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'
            >
              <DateTile
                iso={appointment.startAt}
                timezone={appointment.timezone}
              />
              <div className='min-w-0 flex-1'>
                <h3 className='truncate text-sm font-semibold text-primary-deep'>
                  {appointment.consultationType?.name || 'Consultation Qanoune'}
                </h3>
                <p className='truncate text-sm text-muted-foreground'>
                  {timeOf(appointment.startAt, appointment.timezone)} ·{' '}
                  {clientName(appointment)}
                  {appointment.subject ? ` · ${appointment.subject}` : ''}
                </p>
              </div>
              <StatusBadge status={appointment.status} />
              <div className='flex flex-wrap gap-2'>
                {appointment.meetLink && appointment.status === 'confirmed' && (
                  <ButtonLink
                    size='sm'
                    variant='outline'
                    external
                    href={appointment.meetLink}
                  >
                    <LuVideo /> Visio
                  </ButtonLink>
                )}
                <Button size='sm' onClick={() => onOpen(appointment.id)}>
                  Détails et notes
                </Button>
              </div>
              {appointment.meetLink && (
                <MeetLinkLine
                  className='basis-full'
                  link={appointment.meetLink}
                />
              )}
            </article>
          ))}
        </div>
      )}
    </>
  )
}

export default AgendaSection
