import React from 'react'

import { statusTone } from '@/components/Admin/labels'
import { Badge } from '@/components/Lv/ui'

import { statusLabel } from './format'

/*
 * Small pieces the cabinet and client spaces both use, so a date, a ledger row
 * and a status look the same wherever they appear.
 */

/**
 * The day and month of an appointment, as a small tile. A paid booking that has
 * no slot yet has no date: it reads "À planifier" instead of a made-up day.
 */
/**
 * An instant written in the zone the appointment is held in, not the one the
 * browser happens to be in: the e-mails, the booking pages and the details all say
 * "heure d’Alger", so the lists must read the same time. Without a zone — or one
 * the browser does not know — it falls back to the browser's own.
 */
const inZone = (
  iso: string,
  options: Intl.DateTimeFormatOptions,
  timezone?: string,
  kind: 'date' | 'time' = 'date',
): string => {
  const date = new Date(iso)
  const format = (extra: Intl.DateTimeFormatOptions) =>
    kind === 'time'
      ? date.toLocaleTimeString('fr-FR', { ...options, ...extra })
      : date.toLocaleDateString('fr-FR', { ...options, ...extra })
  if (!timezone) return format({})
  try {
    return format({ timeZone: timezone })
  } catch {
    return format({})
  }
}

export const DateTile = ({
  iso,
  timezone,
}: {
  iso?: string | null
  timezone?: string
}) =>
  !iso ? (
    <span className='grid size-14 shrink-0 place-items-center rounded-xl bg-gold/20 text-center text-[0.65rem] font-semibold uppercase leading-tight text-gold-foreground'>
      À<br />
      planifier
    </span>
  ) : (
    <time
      dateTime={iso}
      className='grid size-14 shrink-0 place-items-center rounded-xl bg-primary-soft text-center leading-tight text-primary-deep'
    >
      <span className='text-lg font-semibold'>
        {inZone(iso, { day: '2-digit' }, timezone)}
      </span>
      <span className='text-[0.7rem] uppercase'>
        {inZone(iso, { month: 'short' }, timezone)}
      </span>
    </time>
  )

export const timeOf = (iso?: string | null, timezone?: string): string =>
  iso
    ? inZone(iso, { hour: '2-digit', minute: '2-digit' }, timezone, 'time')
    : 'Créneau à choisir'

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
)

/** One line of a ledger: what, when, its status, and the amount. */
export const LedgerRow = ({
  title,
  detail,
  status,
  amount,
  actions,
}: {
  title: string
  detail: string
  status: string
  amount: string
  actions?: React.ReactNode
}) => (
  <li className='flex flex-wrap items-center gap-x-4 gap-y-2 py-3'>
    <div className='min-w-0 flex-1'>
      <p className='truncate text-sm font-medium text-primary-deep'>{title}</p>
      <p className='truncate text-xs text-muted-foreground'>{detail}</p>
    </div>
    <StatusBadge status={status} />
    <span className='w-28 text-right text-sm font-semibold text-primary-deep'>
      {amount}
    </span>
    {actions && <div className='flex gap-2'>{actions}</div>}
  </li>
)
