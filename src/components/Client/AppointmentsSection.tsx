import React, { useMemo, useState } from 'react'
import { LuCalendar, LuVideo } from 'react-icons/lu'

import { SpaceAppointment } from '@/api/space.api'
import {
  Button,
  ButtonLink,
  EmptyState,
  INPUT,
  Pills,
  SearchField,
} from '@/components/Lv/ui'
import { money, statusLabel } from '@/components/Space/format'
import { DateTile, StatusBadge, timeOf } from '@/components/Space/parts'

const ACTIVE_BOOKING = ['confirmed', 'pending_payment']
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

type Props = {
  appointments: SpaceAppointment[]
  cancelling: string
  onOpen: (appointmentId: string) => void
  onCancel: (appointment: SpaceAppointment) => void
  /** Limit the list (the overview shows the next few, unfiltered). */
  compact?: boolean
}

/** Whether the client may still cancel this booking themselves. */
export const isCancellable = (appointment: SpaceAppointment): boolean =>
  appointment.side === 'client' &&
  ACTIVE_BOOKING.includes(appointment.status) &&
  new Date(appointment.endAt).getTime() > Date.now()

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
    <DateTile iso={appointment.startAt} />
    <div className='min-w-[11rem] flex-1 basis-44'>
      <h3 className='text-sm font-semibold text-primary-deep'>
        {appointment.consultationType || 'Consultation Qanoune'}
      </h3>
      <p className='text-sm text-muted-foreground'>
        {timeOf(appointment.startAt)} ·{' '}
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
    const filtered = sorted.filter((item) => {
      if (when === 'coming') {
        if (
          new Date(item.endAt).getTime() < now ||
          INACTIVE.includes(item.status)
        ) {
          return false
        }
      }
      if (when === 'past' && new Date(item.endAt).getTime() >= now) return false
      if (status && item.status !== status) return false
      return (
        !needle ||
        `${item.counterpart} ${item.subject ?? ''} ${item.consultationType ?? ''}`
          .toLowerCase()
          .includes(needle)
      )
    })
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
