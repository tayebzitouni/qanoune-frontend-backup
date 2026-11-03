import React, { useMemo, useState } from 'react'
import { LuCalendarCheck, LuVideo } from 'react-icons/lu'

import { Appointment } from '@/api/models/booking'
import {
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

type Props = {
  appointments: Appointment[]
  loading: boolean
  onOpen: (appointmentId: string) => void
}

/**
 * The cabinet's agenda: every consultation booked with it, searchable by client
 * or subject, filterable by period and status, each opening the shared
 * consultation panel (notes, summary, payment, invoice).
 */
const AgendaSection = ({ appointments, loading, onOpen }: Props) => {
  const [when, setWhen] = useState<When>('coming')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')

  const counts = useMemo(() => {
    const now = Date.now()
    return {
      coming: appointments.filter(
        (item) =>
          new Date(item.endAt).getTime() >= now &&
          !INACTIVE.includes(item.status),
      ).length,
      past: appointments.filter((item) => new Date(item.endAt).getTime() < now)
        .length,
      all: appointments.length,
    }
  }, [appointments])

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
      ) : visible.length ? (
        <div className='space-y-3'>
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
      ) : (
        <EmptyState icon={<LuCalendarCheck />} title='Aucun rendez-vous'>
          {search || status
            ? 'Aucun rendez-vous ne correspond à cette recherche.'
            : when === 'coming'
              ? 'Les prochaines réservations apparaîtront automatiquement ici.'
              : 'Aucun rendez-vous dans cette liste.'}
        </EmptyState>
      )}
    </>
  )
}

export default AgendaSection
