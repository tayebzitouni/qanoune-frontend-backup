import React, { useMemo, useState } from 'react'
import { LuCalendar, LuVideo } from 'react-icons/lu'

import { SpaceAppointment } from '@/api/space.api'
import { isInactive } from '@/components/Client/calendarModel'
import {
  Button,
  ButtonLink,
  EmptyState,
  INPUT,
  Pills,
  SearchField,
} from '@/components/Lv/ui'
import { money, statusLabel } from '@/components/Space/format'
import MeetLinkLine from '@/components/Space/MeetLinkLine'
import { DateTile, StatusBadge, timeOf } from '@/components/Space/parts'
import SummaryPreview from '@/components/Space/SummaryPreview'

const ACTIVE_BOOKING = ['confirmed', 'pending_payment', 'awaiting_slot']
const INACTIVE = ['cancelled', 'expired', 'payment_failed']

const WHEN = [
  ['coming', 'À venir'],
  ['past', 'Passés'],
  ['all', 'Tous'],
] as const

type When = (typeof WHEN)[number][0]

const STATUSES = [
  'awaiting_slot',
  'confirmed',
  'completed',
  'pending_payment',
  'cancelled',
  'refunded',
  'expired',
  'payment_failed',
]

type Props = {
  appointments: SpaceAppointment[]
  cancelling: string
  onOpen: (appointmentId: string) => void
  onCancel: (appointment: SpaceAppointment) => void
  /** Limit the list (the overview shows the next few, unfiltered). */
  compact?: boolean
}

/*
 * A paid booking that has no slot yet has no start or end. It is ahead of every
 * date (it still has to happen) and never in the past, which is what these two
 * say; comparing a missing date as 1970 would file it among the oldest.
 */
const startTime = (item: SpaceAppointment): number =>
  item.startAt ? new Date(item.startAt).getTime() : Infinity
const endTime = (item: SpaceAppointment): number =>
  item.endAt ? new Date(item.endAt).getTime() : Infinity

const byStartDesc = (left: SpaceAppointment, right: SpaceAppointment) => {
  const a = startTime(left)
  const b = startTime(right)
  if (a === b) return 0
  return b > a ? 1 : -1
}

const needsSlot = (item: SpaceAppointment): boolean =>
  item.status === 'awaiting_slot'

/** Where a paid client chooses the time of a booking that has none yet. */
export const slotHref = (appointment: SpaceAppointment): string | null =>
  needsSlot(appointment) && appointment.slotToken
    ? `/rendez-vous/creneau?annulation=${encodeURIComponent(
        appointment.slotToken,
      )}&paye=${appointment.priceAmount ? 1 : 0}`
    : null

/**
 * Where a client moves a confirmed consultation to another time, from the
 * personal link of that booking. Null when the rules no longer let them.
 */
export const rescheduleHref = (appointment: SpaceAppointment): string | null =>
  appointment.side === 'client' && appointment.rescheduleToken
    ? `/rendez-vous/modifier?annulation=${encodeURIComponent(
        appointment.rescheduleToken,
      )}`
    : null

/** Whether the client may still cancel this booking themselves. */
export const isCancellable = (appointment: SpaceAppointment): boolean =>
  appointment.side === 'client' &&
  ACTIVE_BOOKING.includes(appointment.status) &&
  endTime(appointment) > Date.now()

export const AppointmentCard = ({
  appointment,
  cancelling,
  onOpen,
  onCancel,
}: {
  appointment: SpaceAppointment
  cancelling: string
  onOpen: (appointmentId: string) => void
  onCancel: (appointment: SpaceAppointment) => void
}) => (
  <article className='flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card'>
    <DateTile iso={appointment.startAt} timezone={appointment.timezone} />
    <div className='min-w-[11rem] flex-1 basis-44'>
      <h3
        className={
          isInactive(appointment.status)
            ? 'text-sm font-semibold text-muted-foreground line-through'
            : 'text-sm font-semibold text-primary-deep'
        }
      >
        {appointment.consultationType || 'Consultation Qanoune'}
      </h3>
      <p className='text-sm text-muted-foreground'>
        {needsSlot(appointment)
          ? 'Réglée — choisissez le jour et l’heure'
          : timeOf(appointment.startAt, appointment.timezone)}{' '}
        ·{' '}
        {appointment.side === 'client'
          ? `avec ${appointment.counterpart}`
          : `client : ${appointment.counterpart}`}
        {appointment.subject ? ` · ${appointment.subject}` : ''}
      </p>
      <p className='text-xs font-medium text-primary'>
        {appointment.priceAmount
          ? money(appointment.priceAmount, appointment.currency)
          : 'Incluse dans votre abonnement'}
      </p>
    </div>
    <div className='flex flex-col items-end gap-2'>
      <StatusBadge status={appointment.status} />
      <div className='flex flex-wrap justify-end gap-2'>
        {slotHref(appointment) && (
          <ButtonLink size='sm' href={slotHref(appointment) as string}>
            Choisir mon créneau
          </ButtonLink>
        )}
        {appointment.meetLink && appointment.status === 'confirmed' && (
          <ButtonLink
            size='sm'
            variant='outline'
            href={appointment.meetLink}
            external
          >
            <LuVideo /> Rejoindre
          </ButtonLink>
        )}
        {rescheduleHref(appointment) && (
          <ButtonLink
            size='sm'
            variant='outline'
            href={rescheduleHref(appointment) as string}
          >
            Modifier
          </ButtonLink>
        )}
        <Button size='sm' onClick={() => onOpen(appointment.id)}>
          Détails
        </Button>
        {isCancellable(appointment) && (
          <Button
            size='sm'
            variant='danger'
            disabled={cancelling === appointment.id}
            onClick={() => onCancel(appointment)}
          >
            {cancelling === appointment.id ? 'Annulation…' : 'Annuler'}
          </Button>
        )}
      </div>
    </div>
    {(appointment.meetLink ||
      appointment.summary ||
      appointment.status === 'completed') && (
      <div className='basis-full space-y-2'>
        <MeetLinkLine link={appointment.meetLink} />
        <SummaryPreview
          summary={appointment.summary}
          status={appointment.status}
          side={appointment.side}
          onOpen={() => onOpen(appointment.id)}
        />
      </div>
    )}
  </article>
)

/**
 * The client's consultations, searchable and filterable. "Détails" opens the
 * shared consultation panel, where they read the cabinet's compte rendu, see the
 * payment and refund position and open the invoice.
 */
const AppointmentsSection = ({
  appointments,
  cancelling,
  onOpen,
  onCancel,
  compact,
}: Props) => {
  const [when, setWhen] = useState<When>(compact ? 'coming' : 'all')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')

  const counts = useMemo(() => {
    const now = Date.now()
    return {
      coming: appointments.filter(
        (item) => endTime(item) >= now && !INACTIVE.includes(item.status),
      ).length,
      past: appointments.filter((item) => endTime(item) < now).length,
      all: appointments.length,
    }
  }, [appointments])

  const visible = useMemo(() => {
    const now = Date.now()
    const needle = search.trim().toLowerCase()
    const sorted = [...appointments].sort(byStartDesc)
    const filtered = sorted.filter((item) => {
      if (when === 'coming') {
        if (endTime(item) < now || INACTIVE.includes(item.status)) {
          return false
        }
      }
      if (when === 'past' && endTime(item) >= now) return false
      if (status && item.status !== status) return false
      return (
        !needle ||
        `${item.counterpart} ${item.subject ?? ''} ${item.consultationType ?? ''}`
          .toLowerCase()
          .includes(needle)
      )
    })
    const ordered = when === 'coming' ? filtered.reverse() : filtered
    // What needs the client first: a paid booking with no time chosen.
    return [
      ...ordered.filter(needsSlot),
      ...ordered.filter((item) => !needsSlot(item)),
    ]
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
            placeholder='Cabinet, objet ou type de consultation'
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

      {visible.length ? (
        <div className='space-y-3'>
          {visible.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              cancelling={cancelling}
              onOpen={onOpen}
              onCancel={onCancel}
            />
          ))}
        </div>
      ) : (
        <EmptyState icon={<LuCalendar />} title='Aucun rendez-vous'>
          {search || status
            ? 'Aucun rendez-vous ne correspond à cette recherche.'
            : 'Vos réservations apparaîtront ici.'}
        </EmptyState>
      )}
    </>
  )
}

export default AppointmentsSection
